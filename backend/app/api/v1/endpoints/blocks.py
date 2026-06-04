from email.mime import image

from fastapi import APIRouter, Depends, Form, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session

import os
from uuid import uuid4

from app.services.alert_service import create_alert
from app.models.emergency_incident import EmergencyIncident
from app.models.app_status import AppStatus
from app.core.database import get_db
from app.models.building import Building
from app.models.building_block import BuildingBlock
from app.models.issue import Issue
from app.models.forum import ForumPost
from app.schemas.forum import ForumPostCreate
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.forum_reply import ForumReply
from app.schemas.forum_reply import ForumReplyCreate
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.forum_reaction import ForumPostReaction, ForumReplyReaction
from app.schemas.forum_reaction import ForumReactionRequest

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

@router.get("/buildings/{building_id}/blocks/{block_id}")
def get_block_detail(
    building_id: int,
    block_id: int,
    db: Session = Depends(get_db),
):
    print(f"Block {block_id} of Building {building_id} requested")
    result = (
    db.query(BuildingBlock, Building)
    .join(Building, BuildingBlock.building_id == Building.id)
    .filter(
        BuildingBlock.id == block_id,
        BuildingBlock.building_id == building_id,
    )
    .first()
)

    if not result:
        raise HTTPException(status_code=404, detail="Block not found")

    block, building = result
    print(f"Block {block_id} of Building {building_id} accessed")
    active_issues = (
        db.query(Issue)
        .filter(
            Issue.building_id == building_id,
            Issue.block_id == block_id,
            Issue.is_solved == False,
        )
        .count()
    )

    forum_posts = (
        db.query(ForumPost)
        .filter(
            ForumPost.building_id == building_id,
            ForumPost.block_id == block_id,
        )
        .count()
    )

    return {
        "id": block.id,
        "buildingId": block.building_id,
        "buildingName": building.name_en,
        "buildingNameZhHant": building.name_zh_hant,
        "name": block.name_en,
        "nameZhHant": block.name_zh_hant,
        "summary": {
            "activeIssues": active_issues,
            "forumPosts": forum_posts,
        },
    }


@router.get("/buildings/{building_id}/blocks/{block_id}/forum")
def get_block_forum_posts(
    building_id: int,
    block_id: int,
    post_type: str | None = None,
    page: int = 1,
    page_size: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_block_or_404(db, building_id, block_id)

    query = (
        db.query(ForumPost, User)
        .join(User, ForumPost.user_id == User.id)
        .filter(
            ForumPost.building_id == building_id,
            ForumPost.block_id == block_id,
        )
    )

    if post_type:
        query = query.filter(ForumPost.post_type == post_type)

    total = query.count()

    posts = (
        query.order_by(ForumPost.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    my_reaction = (
        db.query(ForumPostReaction)
        .filter(
            ForumPostReaction.user_id == current_user.id,
        )
        .first()
    )

    return {
        "items": [
            {
                "id": post.id,
                "buildingId": post.building_id,
                "blockId": post.block_id,
                "authorId": post.user_id,
                "authorName": user.full_name if not post.is_anonymous else "Resident",
                "title": post.title,
                "content": post.content,
                "postType": post.post_type,
                "isAnonymous": post.is_anonymous,
                "likeCount": post.like_count,
                "dislikeCount": post.dislike_count,
                "myReaction": my_reaction.value if my_reaction else 0,
                "replyCount": db.query(ForumReply).filter(ForumReply.post_id == post.id).count(),
                "createdAt": post.created_at,
            }
            for post, user in posts
        ],
        "page": page,
        "pageSize": page_size,
        "total": total,
    }

UPLOAD_DIR = "uploads/forum"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/buildings/{building_id}/blocks/{block_id}/forum")
async def create_block_forum_post(
    building_id: int,
    block_id: int,
    title: str = Form(...),
    content: str = Form(...),
    postType: str = Form(...),
    isAnonymous: bool = Form(False),
    image: UploadFile | None = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_block_or_404(db, building_id, block_id)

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
        file_path = os.path.join(UPLOAD_DIR, filename)

        while os.path.exists(file_path):
            filename = f"{uuid4()}.{ext}"
            file_path = os.path.join(UPLOAD_DIR, filename)

        with open(file_path, "wb") as f:
            f.write(contents)

        image_url = f"/uploads/forum/{filename}"

    post = ForumPost(
        building_id=building_id,
        block_id=block_id,
        user_id=current_user.id,
        title=title,
        content=content,
        post_type=postType,
        is_anonymous=isAnonymous,
        image_url=image_url,
    )

    db.add(post)
    db.commit()
    db.refresh(post)

    return {
        "message": "Block forum post created",
        "post": {
            "id": post.id,
            "buildingId": post.building_id,
            "blockId": post.block_id,
            "title": post.title,
            "imageUrl": post.image_url,
        },
    }


@router.get("/buildings/{building_id}/blocks/{block_id}/forum/{post_id}")
def get_block_forum_post_detail(
    building_id: int,
    block_id: int,
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_block_or_404(db, building_id, block_id)

    result = (
        db.query(ForumPost, User, Building, BuildingBlock)
        .join(User, ForumPost.user_id == User.id)
        .join(Building, ForumPost.building_id == Building.id)
        .join(BuildingBlock, ForumPost.block_id == BuildingBlock.id)
        .filter(
            ForumPost.id == post_id,
            ForumPost.building_id == building_id,
            ForumPost.block_id == block_id,
        )
        .first()
    )

    if not result:
        raise HTTPException(status_code=404, detail="Forum post not found")

    post, user, building, block = result

    reply_rows = (
        db.query(ForumReply, User)
        .join(User, ForumReply.user_id == User.id)
        .filter(ForumReply.post_id == post.id)
        .order_by(ForumReply.created_at.asc())
        .all()
    )

    my_reaction = (
        db.query(ForumPostReaction)
        .filter(
            ForumPostReaction.post_id == post.id,
            ForumPostReaction.user_id == current_user.id,
        )
        .first()
    )

    reply_reactions = (
        db.query(ForumReplyReaction)
        .filter(
            ForumReplyReaction.user_id == current_user.id,
            ForumReplyReaction.reply_id.in_([reply.id for reply, user in reply_rows]),
        )
        .all()
    )

    reply_reaction_map = {
        reaction.reply_id: reaction.value
        for reaction in reply_reactions
    }

    flat_replies = [
    {
        "id": reply.id,
        "parentReplyId": reply.parent_reply_id,
        "content": reply.content,
        "likeCount": reply.like_count,
        "dislikeCount": reply.dislike_count,
        "myReaction": reply_reaction_map.get(reply.id),
        "createdAt": reply.created_at,
        "author": {
            "id": user.id,
            "name": user.full_name,
        },
        "children": [],
    }
    for reply, user in reply_rows
]

    reply_map = {reply["id"]: reply for reply in flat_replies}
    root_replies = []

    for reply in flat_replies:
        parent_id = reply["parentReplyId"]

        if parent_id and parent_id in reply_map:
            reply_map[parent_id]["children"].append(reply)
        else:
            root_replies.append(reply)

    return {
        "id": post.id,
        "buildingId": post.building_id,
        "blockId": post.block_id,
        "title": post.title,
        "content": post.content,
        "postType": post.post_type,
        "isAnonymous": post.is_anonymous,
        "isPinned": False,
        "likeCount": post.like_count,
        "dislikeCount": post.dislike_count,
        "imageUrl": post.image_url,
        "myReaction": my_reaction.value if my_reaction else None,
        "replyCount": len(flat_replies),
        "createdAt": post.created_at,
        "updatedAt": post.created_at,
        "author": {
            "id": None if post.is_anonymous else user.id,
            "name": "Anonymous" if post.is_anonymous else user.full_name,
        },
        "building": {
            "id": building.id,
            "name": building.name_en,
        },
        "block": {
            "id": block.id,
            "name": block.name_en,
        },
        "replyCount": len(flat_replies),
        "replies": root_replies,
    }

@router.post("/buildings/{building_id}/blocks/{block_id}/forum/{post_id}/replies")
def create_forum_reply(
    building_id: int,
    block_id: int,
    post_id: int,
    payload: ForumReplyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_block_or_404(db, building_id, block_id)

    post = (
        db.query(ForumPost)
        .filter(
            ForumPost.id == post_id,
            ForumPost.building_id == building_id,
            ForumPost.block_id == block_id,
        )
        .first()
    )

    if not post:
        raise HTTPException(status_code=404, detail="Forum post not found")

    if payload.parentReplyId:
        parent_reply = (
            db.query(ForumReply)
            .filter(
                ForumReply.id == payload.parentReplyId,
                ForumReply.post_id == post_id,
            )
            .first()
        )

        if not parent_reply:
            raise HTTPException(status_code=404, detail="Parent reply not found")

    reply = ForumReply(
        post_id=post_id,
        user_id=current_user.id,
        parent_reply_id=payload.parentReplyId,
        content=payload.content,
    )

    db.add(reply)
    db.commit()
    db.refresh(reply)

    return {
        "message": "Reply created",
        "reply": {
            "id": reply.id,
            "postId": reply.post_id,
            "parentReplyId": reply.parent_reply_id,
            "content": reply.content,
            "createdAt": reply.created_at,
            "author": {
                "id": current_user.id,
                "name": current_user.full_name,
            },
        },
    }

@router.post("/buildings/{building_id}/blocks/{block_id}/forum/{post_id}/reaction")
def react_to_forum_post(
    building_id: int,
    block_id: int,
    post_id: int,
    payload: ForumReactionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    post = (
        db.query(ForumPost)
        .filter(
            ForumPost.id == post_id,
            ForumPost.building_id == building_id,
            ForumPost.block_id == block_id,
        )
        .first()
    )

    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    existing = (
        db.query(ForumPostReaction)
        .filter(
            ForumPostReaction.post_id == post_id,
            ForumPostReaction.user_id == current_user.id,
        )
        .first()
    )

    old_value = existing.value if existing else None
    new_value = payload.reaction

    # clicked same reaction again = cancel
    if old_value == new_value:
        new_value = None

    # remove old count
    if old_value == 1:
        post.like_count -= 1
    elif old_value == -1:
        post.dislike_count -= 1

    # add new count
    if new_value == 1:
        post.like_count += 1
    elif new_value == -1:
        post.dislike_count += 1

    post.like_count = max(post.like_count, 0)
    post.dislike_count = max(post.dislike_count, 0)

    if new_value is None:
        if existing:
            db.delete(existing)
    else:
        if existing:
            existing.value = new_value
        else:
            db.add(
                ForumPostReaction(
                    post_id=post_id,
                    user_id=current_user.id,
                    value=new_value,
                )
            )

    db.commit()
    db.refresh(post)

    return {
        "postId": post.id,
        "likeCount": post.like_count,
        "dislikeCount": post.dislike_count,
        "myReaction": new_value,
    }

@router.post("/buildings/{building_id}/blocks/{block_id}/forum/{post_id}/replies/{reply_id}/reaction")
def react_to_forum_reply(
    building_id: int,
    block_id: int,
    post_id: int,
    reply_id: int,
    payload: ForumReactionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    post = (
        db.query(ForumPost)
        .filter(
            ForumPost.id == post_id,
            ForumPost.building_id == building_id,
            ForumPost.block_id == block_id,
        )
        .first()
    )

    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    reply = (
        db.query(ForumReply)
        .filter(
            ForumReply.id == reply_id,
            ForumReply.post_id == post_id,
        )
        .first()
    )

    if not reply:
        raise HTTPException(status_code=404, detail="Reply not found")

    existing = (
        db.query(ForumReplyReaction)
        .filter(
            ForumReplyReaction.reply_id == reply_id,
            ForumReplyReaction.user_id == current_user.id,
        )
        .first()
    )

    old_value = existing.value if existing else None
    new_value = payload.reaction

    if new_value == old_value:
        new_value = None

    if old_value == 1:
        reply.like_count -= 1
    elif old_value == -1:
        reply.dislike_count -= 1

    if new_value == 1:
        reply.like_count += 1
    elif new_value == -1:
        reply.dislike_count += 1

    reply.like_count = max(0, reply.like_count)
    reply.dislike_count = max(0, reply.dislike_count)

    if new_value is None:
        if existing:
            db.delete(existing)
    else:
        if existing:
            existing.value = new_value
        else:
            db.add(
                ForumReplyReaction(
                    reply_id=reply_id,
                    user_id=current_user.id,
                    value=new_value,
                )
            )

    db.commit()
    db.refresh(reply)

    return {
        "replyId": reply.id,
        "likeCount": reply.like_count,
        "dislikeCount": reply.dislike_count,
        "myReaction": new_value,
    }

@router.post("/buildings/{building_id}/blocks/{block_id}/issues/emergency")
async def create_block_emergency_issue(
    building_id: int,
    block_id: int,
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
    
    
    # validate block exists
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
        block_id=block_id,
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
    db.flush()  # to get issue.id before commit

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
        block_id=block_id,
        created_by=current_user.id,
    )

    if activateEmergencyMode.lower() == "true":
        status = db.query(AppStatus).filter(AppStatus.id == 1).first()

        if not status:
            status = AppStatus(id=1)
            db.add(status)

        status.mode = "emergency"
        status.message = f"Emergency reported : {title}"

    db.commit()
    db.refresh(issue)

    return {
        "message": "Emergency issue created",
        "issue": {
            "id": issue.id,
            "buildingId": issue.building_id,
            "blockId": issue.block_id,
            "title": issue.title,
        },
    }