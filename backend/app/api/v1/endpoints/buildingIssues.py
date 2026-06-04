import os
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.models.emergency_incident import EmergencyIncident
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.building import Building
from app.models.building_block import BuildingBlock
from app.models.issue import Issue
from app.models.issue_reply import IssueReply
from app.models.issue_confirmation import IssueConfirmation
from app.schemas.issue import IssueReplyCreate, IssueStatusUpdate
from app.models.app_status import AppStatus
from app.services.alert_service import create_alert


router = APIRouter()
@router.get("/buildings/{building_id}/issues")
def get_building_issues(
    building_id: int,
    db: Session = Depends(get_db),
):
    building = db.query(Building).filter(Building.id == building_id).first()

    if not building:
        raise HTTPException(status_code=404, detail="Building not found")

    issues = (
        db.query(Issue, BuildingBlock)
        .outerjoin(BuildingBlock, Issue.block_id == BuildingBlock.id)
        .filter(Issue.building_id == building_id)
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
                "sameIssueCount": issue.same_issue_count,
                "block": (
                    {
                        "id": block.id,
                        "name": block.name_en,
                    }
                    if block
                    else None
                ),
            }
            for issue, block in issues
        ]
    }

@router.post("/buildings/{building_id}/issues")
async def create_building_issue(
    building_id: int,
    title: str = Form(...),
    description: str = Form(...),
    issueType: str = Form(...),
    urgency: str = Form("Medium"),
    locationNote: str = Form(""),
    isAnonymous: str = Form("false"),
    parentIssueId: int | None = Form(None),
    image: UploadFile | None = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    building = db.query(Building).filter(Building.id == building_id).first()

    if not building:
        raise HTTPException(status_code=404, detail="Building not found")

    if parentIssueId:
        parent_issue = (
            db.query(Issue)
            .filter(
                Issue.id == parentIssueId,
                Issue.building_id == building_id,
            )
            .first()
        )

        if not parent_issue:
            raise HTTPException(status_code=404, detail="Parent issue not found")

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

        while os.path.exists(file_path):
            filename = f"{uuid4()}.{ext}"
            file_path = os.path.join("uploads/issues", filename)

        with open(file_path, "wb") as file:
            file.write(contents)

        image_url = f"/uploads/issues/{filename}"

    issue = Issue(
        building_id=building_id,
        block_id=None,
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
        "message": "Building issue created",
        "issue": {
            "id": issue.id,
            "buildingId": issue.building_id,
            "blockId": issue.block_id,
            "title": issue.title,
            "imageUrl": issue.image_url,
        },
    }

@router.get("/buildings/{building_id}/issues/{issue_id}")
def get_building_issue_detail(
    building_id: int,
    issue_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = (
        db.query(Issue, User, Building, BuildingBlock)
        .join(User, Issue.user_id == User.id)
        .join(Building, Issue.building_id == Building.id)
        .outerjoin(BuildingBlock, Issue.block_id == BuildingBlock.id)
        .filter(
            Issue.id == issue_id,
            Issue.building_id == building_id,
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

    confirmation = (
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
        .order_by(Issue.created_at.desc())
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
        "myConfirmation": confirmation is not None,
        "imageUrl": issue.image_url,
        "parentIssueId": issue.parent_issue_id,
        "postedAt": issue.created_at,
        "updatedAt": issue.updated_at,
        "author": (
            {"id": None, "name": "Anonymous"}
            if issue.is_anonymous
            else {"id": user.id, "name": user.full_name}
        ),
        "building": {
            "id": building.id,
            "name": building.name_en,
        },
        "block": (
            {
                "id": block.id,
                "name": block.name_en,
            }
            if block
            else None
        ),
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
    }

@router.post("/buildings/{building_id}/issues/{issue_id}/same")
def toggle_same_building_issue(
    building_id: int,
    issue_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    issue = (
        db.query(Issue)
        .filter(
            Issue.id == issue_id,
            Issue.building_id == building_id,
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

@router.post("/buildings/{building_id}/issues/{issue_id}/status")
def update_building_issue_status(
    building_id: int,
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

@router.post("/buildings/{building_id}/issues/{issue_id}/replies")
def create_building_issue_reply(
    building_id: int,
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

@router.get("/buildings/{building_id}/issues/{issue_id}/confirmations")
def get_building_issue_confirmations(
    building_id: int,
    issue_id: int,
    db: Session = Depends(get_db),
):
    issue = (
        db.query(Issue)
        .filter(
            Issue.id == issue_id,
            Issue.building_id == building_id,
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

@router.post("/buildings/{building_id}/issues/{issue_id}/confirmations")
async def submit_building_issue_confirmation(
    building_id: int,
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

        while os.path.exists(file_path):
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
        db.add(
            IssueConfirmation(
                issue_id=issue_id,
                user_id=current_user.id,
                note=note or None,
                image_url=image_url,
            )
        )
        issue.same_issue_count += 1

    db.commit()
    db.refresh(issue)

    return {
        "issueId": issue.id,
        "sameIssueCount": issue.same_issue_count,
        "myConfirmation": True,
    }

@router.post("/buildings/{building_id}/issues/emergency")
async def create_building_emergency_issue(
    building_id: int,
    title: str = Form(...),
    description: str = Form(...),
    emergencyType: str = Form(...),
    locationNote: str = Form(...),
    peopleAffected: str = Form(""),
    activateEmergencyMode: str = Form("true"),
    image: UploadFile | None = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    building = db.query(Building).filter(Building.id == building_id).first()

    if not building:
        raise HTTPException(status_code=404, detail="Building not found")

    image_url = None
    UPLOAD_DIR = "uploads/emergency"
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    if image:
        allowed_types = ["image/jpeg", "image/png", "image/webp"]

        if image.content_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail="Invalid image type",
            )

        contents = await image.read()

        if len(contents) > 5 * 1024 * 1024:
            raise HTTPException(
                status_code=400,
                detail="Image too large",
            )

        ext = image.filename.split(".")[-1].lower()

        filename = f"{uuid4()}.{ext}"

        file_path = os.path.join(
            UPLOAD_DIR,
            filename,
        )

        while os.path.exists(file_path):
            filename = f"{uuid4()}.{ext}"
            file_path = os.path.join(
                UPLOAD_DIR,
                filename,
            )

        with open(file_path, "wb") as f:
            f.write(contents)

        image_url = f"/uploads/emergency/{filename}"

    issue = Issue(
        building_id=building_id,
        block_id=None,
        user_id=current_user.id,
        title=title,
        description=description,
        issue_type=emergencyType,
        urgency="High",
        location_note=locationNote,
        is_anonymous=False,
        is_solved=False,
        image_url=image_url,
        is_emergency=True,
        people_affected=peopleAffected or None,
    )

    db.add(issue)
    db.flush()  # Get issue.id before commit

    building = db.query(Building).filter(Building.id == building_id).first()
   
    incident = EmergencyIncident(
        issue_id=issue.id,
        building_id=building_id,
        block_id=None,
        incident_type=emergencyType,
        title=title,
        description=description,
        latitude=building.latitude,
        longitude=building.longitude,
        status="active",
    )

    db.add(incident)

    create_alert(
        db=db,
        title=f"Emergency reported: {title}",
        content=(
            f"{emergencyType} reported.\n\n"
            f"Location: {locationNote}\n\n"
            f"Details: {description}"
        ),
        alert_type="Emergency",
        priority="Critical",
        building_id=building_id,
        created_by=current_user.id,
    )

    if activateEmergencyMode.lower() == "true":
        status = db.query(AppStatus).filter(AppStatus.id == 1).first()

        if not status:
            status = AppStatus(id=1)
            db.add(status)

        status.mode = "emergency"
        status.message = f"Emergency reported: {title}"

    db.commit()
    db.refresh(issue)

    return {
        "message": "Emergency issue created",
        "issue": {
            "id": issue.id,
            "buildingId": issue.building_id,
            "blockId": None,
            "title": issue.title,
        },
    }