import os
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.issue import Issue
from app.models.issue_reply import IssueReply
from app.models.building import Building
from app.models.building_block import BuildingBlock
from app.schemas.issue import IssueReplyCreate, IssueStatusUpdate
from app.models.issue_confirmation import IssueConfirmation

router = APIRouter()

UPLOAD_DIR = "uploads/issues"
os.makedirs(UPLOAD_DIR, exist_ok=True)


router = APIRouter()

def get_block_or_404(db: Session, building_id: int, block_id: int):
    print("building_id:", building_id, type(building_id))
    print("block_id:", block_id, type(block_id))

    by_id = db.query(BuildingBlock).filter(
        BuildingBlock.id == block_id
    ).first()

    print("block by id:", by_id)
    if by_id:
        print("block db building_id:", by_id.building_id)

    block = (
        db.query(BuildingBlock)
        .filter(
            BuildingBlock.id == block_id,
            BuildingBlock.building_id == building_id,
        )
        .first()
    )

    if not block:
        raise HTTPException(
            status_code=404,
            detail=f"Block {block_id} not found under building {building_id}",
        )

    return block


@router.get("/buildings/{building_id}/blocks/{block_id}/issues")
def get_block_issues(
    building_id: int,
    block_id: int,
    db: Session = Depends(get_db),
):
    get_block_or_404(db, building_id, block_id)

    issues = (
        db.query(Issue, BuildingBlock)
        .outerjoin(BuildingBlock, Issue.block_id == BuildingBlock.id)
        .filter(
            Issue.building_id == building_id,
            Issue.block_id == block_id,
        )
        .order_by(Issue.updated_at.desc())
        .all()
    )

    return {
        "items": [
            {
                "id": issue.id,
                "title": issue.title,
                "description": issue.description,
                "postedAt": issue.created_at,
                "updatedAt": issue.updated_at,
                "issueType": issue.issue_type,
                "urgency": issue.urgency,
                "locationNote": issue.location_note,
                "isSolved": issue.is_solved,
                "imageUrl": issue.image_url,
                "block": {
                    "id": block.id if block else None,
                    "name": block.name_en if block else None,
                },
                "sameIssueCount": issue.same_issue_count,
            }
            for issue, block in issues
        ]
    }

@router.post("/buildings/{building_id}/blocks/{block_id}/issues")
async def create_block_issue(
    building_id: int,
    block_id: int,
    title: str = Form(...),
    description: str = Form(...),
    issueType: str = Form(...),
    urgency: str = Form("Medium"),
    locationNote: str = Form(""),
    isAnonymous: str = Form("false"),
    image: UploadFile | None = File(None),
    parentIssueId: int | None = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    block = (
        db.query(BuildingBlock)
        .filter(
            BuildingBlock.id == block_id,
            BuildingBlock.building_id == building_id,
        )
        .first()
    )

    if not block:
        raise HTTPException(status_code=404, detail="Block not found")

    image_url = None

    if parentIssueId:
        parent_issue = (
            db.query(Issue)
            .filter(
                Issue.id == parentIssueId,
                Issue.building_id == building_id,
                Issue.block_id == block_id,
            )
            .first()
        )

        if not parent_issue:
            raise HTTPException(status_code=404, detail="Parent issue not found")

    if image:
        allowed_types = ["image/jpeg", "image/png", "image/webp"]

        if image.content_type not in allowed_types:
            raise HTTPException(status_code=400, detail="Invalid image type")

        contents = await image.read()

        if len(contents) > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Image too large")

        ext = image.filename.split(".")[-1].lower()
        filename = f"{uuid4()}.{ext}"
        file_path = os.path.join(UPLOAD_DIR, filename)

        while os.path.exists(file_path):
            filename = f"{uuid4()}.{ext}"
            file_path = os.path.join(UPLOAD_DIR, filename)

        with open(file_path, "wb") as file:
            file.write(contents)

        image_url = f"/uploads/issues/{filename}"

    issue = Issue(
        building_id=building_id,
        block_id=block_id,
        user_id=current_user.id,
        title=title,
        description=description,
        issue_type=issueType,
        urgency=urgency,
        location_note=locationNote or None,
        is_anonymous=isAnonymous.lower() == "true",
        image_url=image_url,
        parent_issue_id=parentIssueId,
    )

    db.add(issue)
    db.commit()
    db.refresh(issue)

    return {
        "message": "Issue created",
        "issue": {
            "id": issue.id,
            "buildingId": issue.building_id,
            "blockId": issue.block_id,
            "title": issue.title,
            "imageUrl": issue.image_url,
        },
    }

@router.get("/buildings/{building_id}/blocks/{block_id}/issues/{issue_id}")
def get_block_issue_detail(
    building_id: int,
    block_id: int,
    issue_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = (
        db.query(Issue, User, Building, BuildingBlock)
        .join(User, Issue.user_id == User.id)
        .join(Building, Issue.building_id == Building.id)
        .join(BuildingBlock, Issue.block_id == BuildingBlock.id)
        .filter(
            Issue.id == issue_id,
            Issue.building_id == building_id,
            Issue.block_id == block_id,
        )
        .first()
    )

    if not result:
        raise HTTPException(status_code=404, detail="Issue not found")

    issue, user, building, block = result

    replies = (
        db.query(IssueReply, User)
        .join(User, IssueReply.user_id == User.id)
        .filter(IssueReply.issue_id == issue.id)
        .order_by(IssueReply.created_at.asc())
        .all()
    )

    my_confirmation = (
    db.query(IssueConfirmation)
    .filter(
        IssueConfirmation.issue_id == issue.id,
        IssueConfirmation.user_id == current_user.id,
    )
    .first()
    )

    follow_up_issues = (
        db.query(Issue)
        .filter(Issue.parent_issue_id == issue.id)
        .order_by(Issue.created_at.asc())
        .all()
    )

    return {
        "id": issue.id,
        "buildingId": issue.building_id,
        "blockId": issue.block_id,
        "title": issue.title,
        "description": issue.description,
        "issueType": issue.issue_type,
        "urgency": issue.urgency,
        "locationNote": issue.location_note,
        "isSolved": issue.is_solved,
        "sameIssueCount": issue.same_issue_count,
        "imageUrl": issue.image_url,
        "postedAt": issue.created_at,
        "updatedAt": issue.updated_at,
        "author": (
            {
                "id": None,
                "name": "Anonymous",
            }
            if issue.is_anonymous
            else {
                "id": user.id,
                "name": user.full_name,
            }
        ),
        "followUpIssues": [
            {
                "id": item.id,
                "title": item.title,
                "issueType": item.issue_type,
                "isSolved": item.is_solved,
                "postedAt": item.created_at,
            }
            for item in follow_up_issues
        ],
        "building": {
            "id": building.id,
            "name": building.name_en,
        },
        "block": {
            "id": block.id,
            "name": block.name_en,
        },
        "myConfirmation": my_confirmation is not None,
        "replies": [
            {
                "id": reply.id,
                "content": reply.content,
                "createdAt": reply.created_at,
                "author": {
                    "id": reply_user.id,
                    "name": reply_user.full_name,
                },
            }
            for reply, reply_user in replies
        ],
    }

@router.post("/buildings/{building_id}/blocks/{block_id}/issues/{issue_id}/same")
def confirm_same_issue(
    building_id: int,
    block_id: int,
    issue_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    issue = (
        db.query(Issue)
        .filter(
            Issue.id == issue_id,
            Issue.building_id == building_id,
            Issue.block_id == block_id,
        )
        .first()
    )

    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")


    existing = (
        db.query(IssueConfirmation)
        .filter(
            IssueConfirmation.issue_id == issue_id,
            IssueConfirmation.user_id == current_user.id,
        )
        .first()
    )
    

    if existing:
        db.delete(existing)
        issue.same_issue_count = max(0, issue.same_issue_count - 1)
        my_confirmation = False
    else:
        db.add(
            IssueConfirmation(
                issue_id=issue_id,
                user_id=current_user.id,
            )
        )
        issue.same_issue_count += 1
        my_confirmation = True

    db.commit()
    db.refresh(issue)


    return {
        "issueId": issue.id,
        "sameIssueCount": issue.same_issue_count,
        "myConfirmation": my_confirmation,
    }

@router.post("/buildings/{building_id}/blocks/{block_id}/issues/{issue_id}/status")
def update_issue_status(
    building_id: int,
    block_id: int,
    issue_id: int,
    payload: IssueStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    issue = (
        db.query(Issue)
        .filter(
            Issue.id == issue_id,
            Issue.building_id == building_id,
            Issue.block_id == block_id,
        )
        .first()
    )

    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    issue.is_solved = payload.isSolved

    db.commit()
    db.refresh(issue)

    return {
        "issueId": issue.id,
        "isSolved": issue.is_solved,
        "updatedAt": issue.updated_at,
    }

@router.post("/buildings/{building_id}/blocks/{block_id}/issues/{issue_id}/replies")
def create_issue_reply(
    building_id: int,
    block_id: int,
    issue_id: int,
    payload: IssueReplyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    issue = (
        db.query(Issue)
        .filter(
            Issue.id == issue_id,
            Issue.building_id == building_id,
            Issue.block_id == block_id,
        )
        .first()
    )

    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    if not payload.content.strip():
        raise HTTPException(status_code=400, detail="Reply cannot be empty")

    reply = IssueReply(
        issue_id=issue.id,
        user_id=current_user.id,
        content=payload.content.strip(),
    )

    db.add(reply)
    db.commit()
    db.refresh(reply)

    return {
        "message": "Reply created",
        "reply": {
            "id": reply.id,
            "content": reply.content,
            "createdAt": reply.created_at,
            "author": {
                "id": current_user.id,
                "name": current_user.full_name,
            },
        },
    }

@router.post("/buildings/{building_id}/blocks/{block_id}/issues/{issue_id}/confirmations")
async def submit_issue_confirmation(
    building_id: int,
    block_id: int,
    issue_id: int,
    note: str = Form(""),
    image: UploadFile | None = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    issue = (
        db.query(Issue)
        .filter(
            Issue.id == issue_id,
            Issue.building_id == building_id,
            Issue.block_id == block_id,
        )
        .first()
    )

    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    image_url = None

    if image:
        allowed_types = ["image/jpeg", "image/png", "image/webp"]

        if image.content_type not in allowed_types:
            raise HTTPException(status_code=400, detail="Invalid image type")

        contents = await image.read()

        if len(contents) > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Image too large")

        ext = image.filename.split(".")[-1].lower()
        filename = f"{uuid4()}.{ext}"
        file_path = os.path.join("uploads/issues", filename)

        with open(file_path, "wb") as file:
            file.write(contents)

        image_url = f"/uploads/issues/{filename}"

    existing = (
        db.query(IssueConfirmation)
        .filter(
            IssueConfirmation.issue_id == issue_id,
            IssueConfirmation.user_id == current_user.id,
        )
        .first()
    )

    if existing:
        existing.note = note or existing.note
        if image_url:
            existing.image_url = image_url
    else:
        confirmation = IssueConfirmation(
            issue_id=issue_id,
            user_id=current_user.id,
            note=note or None,
            image_url=image_url,
        )
        db.add(confirmation)
        issue.same_issue_count += 1

    db.commit()
    db.refresh(issue)

    return {
        "issueId": issue.id,
        "sameIssueCount": issue.same_issue_count,
        "myConfirmation": True,
    }

@router.get("/buildings/{building_id}/blocks/{block_id}/issues/{issue_id}/confirmations")
def get_issue_confirmations(
    building_id: int,
    block_id: int,
    issue_id: int,
    db: Session = Depends(get_db),
):
    issue = (
        db.query(Issue)
        .filter(
            Issue.id == issue_id,
            Issue.building_id == building_id,
            Issue.block_id == block_id,
        )
        .first()
    )

    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    rows = (
        db.query(IssueConfirmation, User)
        .join(User, IssueConfirmation.user_id == User.id)
        .filter(IssueConfirmation.issue_id == issue_id)
        .order_by(IssueConfirmation.created_at.desc())
        .all()
    )

    return {
        "items": [
            {
                "id": confirmation.id,
                "note": confirmation.note,
                "imageUrl": confirmation.image_url,
                "createdAt": confirmation.created_at,
                "author": {
                    "id": user.id,
                    "name": user.full_name,
                },
            }
            for confirmation, user in rows
        ]
    }