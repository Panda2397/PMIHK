from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, selectinload
import os
from uuid import uuid4

from app.core.database import get_db
from app.models.building import Building
from app.models.building_block import BuildingBlock
from app.models.forum import ForumPost
from app.models.forum_reaction import ForumPostReaction
from app.models.user import User
from app.core.dependencies import get_current_user
from app.schemas.forum_reaction import ForumReactionRequest
from fastapi import HTTPException, UploadFile, File, Form
from app.models.forum_reply import ForumReply
from app.models.forum_reaction import ForumReplyReaction
from app.schemas.forum_reply import ForumReplyCreate
from app.models.shelter import Shelter
from app.models.emergency_incident import EmergencyIncident

router = APIRouter()



@router.get("/buildings/map")
def get_buildings_map(db: Session = Depends(get_db)):
    buildings = (
        db.query(Building)
        .options(selectinload(Building.blocks))
        .all()
    )

    return {
        "items": [
            {
                "id": b.id,
                "type": "estate",
                "name": b.name_en,
                "district": b.district_en,
                "region": b.region_en,
                "position": [float(b.latitude), float(b.longitude)],
                "estateType": b.estate_type_en,
                "yearOfIntake": b.year_of_intake,
                "numberOfBlocks": b.number_of_blocks,
                "riskLevel": b.risk_level,
                "blocks": [
                    {
                        "id": block.id,
                        "name": block.name_en,
                    }
                    for block in b.blocks
                ],
            }
            for b in buildings
        ]
    }

@router.get("/buildings/{building_id}")
def get_building_detail(
    building_id: int,
    db: Session = Depends(get_db),
):
    building = db.query(Building).filter(Building.id == building_id).first()

    if not building:
        raise HTTPException(status_code=404, detail="Building not found")

    return {
        "id": building.id,
        "name": building.name_en,
        "nameZhHant": building.name_zh_hant,
        "district": building.district_en,
        "region": building.region_en,
        "latitude": building.latitude,
        "longitude": building.longitude,
    }

@router.get("/emergency/map")
def get_emergency_map(db: Session = Depends(get_db)):
    incident_rows = (
        db.query(EmergencyIncident, Building)
        .join(Building, EmergencyIncident.building_id == Building.id)
        .filter(EmergencyIncident.status == "active")
        .order_by(EmergencyIncident.created_at.desc())
        .all()
    )

    shelters = (
        db.query(Shelter)
        .filter(Shelter.latitude.isnot(None))
        .filter(Shelter.longitude.isnot(None))
        .all()
    )

    return {
        "hazards": [
            {
                "id": building.id,
                "type": "estate",
                "isHazard": True,
                "incidentId": incident.id,
                "name": building.name_en,
                "title": incident.title,
                "incidentType": incident.incident_type,
                "description": incident.description,
                "buildingId": building.id,
                "blockId": incident.block_id,
                "issueId": incident.issue_id,
                "district": building.district_en,
                "riskLevel": "High",
                "position": [incident.latitude, incident.longitude],
                "status": incident.status,
                "createdAt": incident.created_at,
                "blocks": [
                    {
                        "id": block.id,
                        "name": block.name_en,
                    }
                    for block in building.blocks
                ],
            }
            for incident, building in incident_rows
            if incident.latitude is not None and incident.longitude is not None
        ],
        "shelters": [
            {
                "id": shelter.id,
                "type": "shelter",
                "name": shelter.name,
                "district": shelter.district,
                "status": shelter.status,
                "capacity": shelter.capacity,
                "currentOccupancy": shelter.current_occupancy,
                "position": [shelter.latitude, shelter.longitude],
            }
            for shelter in shelters
        ],
    }


@router.get("/buildings/{building_id}/blocks")
def get_building_blocks(
    building_id: int,
    db: Session = Depends(get_db),
):
    blocks = (
        db.query(BuildingBlock)
        .filter(BuildingBlock.building_id == building_id)
        .order_by(BuildingBlock.name_en.asc())
        .all()
    )

    return {
        "items": [
            {
                "id": block.id,
                "name": block.name_en,
            }
            for block in blocks
        ]
    }

@router.get("/buildings/{building_id}/forum")
def get_building_forum_posts(
    building_id: int,
    post_type: str | None = None,
    block_id: int | None = None,
    page: int = 1,
    page_size: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = (
        db.query(ForumPost, User, BuildingBlock)
        .join(User, ForumPost.user_id == User.id)
        .outerjoin(BuildingBlock, ForumPost.block_id == BuildingBlock.id)
        .filter(ForumPost.building_id == building_id)
    )

    if post_type:
        query = query.filter(ForumPost.post_type == post_type)

    if block_id is not None:
        query = query.filter(ForumPost.block_id == block_id)

    total = query.count()

    rows = (
        query.order_by(ForumPost.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    post_ids = [post.id for post, user, block in rows]

    reactions = []

    if post_ids:
        reactions = (
            db.query(ForumPostReaction)
            .filter(
                ForumPostReaction.user_id == current_user.id,
                ForumPostReaction.post_id.in_(post_ids),
            )
            .all()
        )

    reaction_map = {
        reaction.post_id: reaction.value
        for reaction in reactions
    }

    return {
        "items": [
            {
                "id": post.id,
                "buildingId": post.building_id,
                "block": (
                    {
                        "id": block.id,
                        "name": block.name_en,
                    }
                    if block
                    else None
                ),
                "title": post.title,
                "content": post.content,
                "authorName": "Anonymous"
                if post.is_anonymous
                else user.full_name,
                "createdAt": post.created_at,
                "updatedAt": post.created_at,
                "postType": post.post_type,
                "replyCount": db.query(ForumReply).filter(ForumReply.post_id == post.id).count(),
                "likeCount": post.like_count,
                "dislikeCount": post.dislike_count,
                "myReaction": reaction_map.get(post.id),
                "isPinned": False,
            }
            for post, user, block in rows
        ],
        "page": page,
        "pageSize": page_size,
        "total": total,
    }

@router.post("/buildings/{building_id}/forum/{post_id}/reaction")
def react_to_building_forum_post(
    building_id: int,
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

    if old_value == new_value:
        new_value = None

    if old_value == 1:
        post.like_count -= 1
    elif old_value == -1:
        post.dislike_count -= 1

    if new_value == 1:
        post.like_count += 1
    elif new_value == -1:
        post.dislike_count += 1

    post.like_count = max(0, post.like_count)
    post.dislike_count = max(0, post.dislike_count)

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

UPLOAD_DIR = "uploads/forum"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/buildings/{building_id}/forum")
async def create_building_forum_post(
    building_id: int,
    title: str = Form(...),
    content: str = Form(...),
    postType: str = Form(...),
    isAnonymous: bool = Form(False),
    image: UploadFile | None = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    image_url = None

    if image:
        allowed_types = ["image/jpeg", "image/png", "image/webp"]

        if image.content_type not in allowed_types:
            raise HTTPException(status_code=400, detail="Invalid image type")

        ext = image.filename.split(".")[-1].lower()
        filename = f"{uuid4()}.{ext}"
        file_path = os.path.join(UPLOAD_DIR, filename)

        contents = await image.read()

        if len(contents) > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Image too large")

        with open(file_path, "wb") as f:
            f.write(contents)

        image_url = f"/uploads/forum/{filename}"

    post = ForumPost(
        building_id=building_id,
        block_id=None,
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
        "message": "Forum post created",
        "post": {
            "id": post.id,
            "buildingId": post.building_id,
            "blockId": post.block_id,
            "title": post.title,
            "imageUrl": post.image_url,
        },
    }

@router.get("/buildings/{building_id}/forum/{post_id}")
def get_building_forum_post_detail(
    building_id: int,
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = (
        db.query(ForumPost, User, Building, BuildingBlock)
        .join(User, ForumPost.user_id == User.id)
        .join(Building, ForumPost.building_id == Building.id)
        .outerjoin(BuildingBlock, ForumPost.block_id == BuildingBlock.id)
        .filter(
            ForumPost.id == post_id,
            ForumPost.building_id == building_id,
        )
        .first()
    )

    if not result:
        raise HTTPException(status_code=404, detail="Forum post not found")

    post, user, building, block = result

    my_reaction = (
        db.query(ForumPostReaction)
        .filter(
            ForumPostReaction.post_id == post.id,
            ForumPostReaction.user_id == current_user.id,
        )
        .first()
    )

    reply_count = (
        db.query(ForumReply)
        .filter(ForumReply.post_id == post.id)
        .count()
    )

    reply_rows = (
        db.query(ForumReply, User)
        .join(User, ForumReply.user_id == User.id)
        .filter(ForumReply.post_id == post.id)
        .order_by(ForumReply.created_at.asc())
        .all()
    )

    reply_ids = [reply.id for reply, user in reply_rows]

    reply_reactions = []

    if reply_ids:
        reply_reactions = (
            db.query(ForumReplyReaction)
            .filter(
                ForumReplyReaction.user_id == current_user.id,
                ForumReplyReaction.reply_id.in_(reply_ids),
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
            "createdAt": reply.created_at,
            "likeCount": reply.like_count,
            "dislikeCount": reply.dislike_count,
            "myReaction": reply_reaction_map.get(reply.id),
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
        "imageUrl": post.image_url,
        "likeCount": post.like_count,
        "dislikeCount": post.dislike_count,
        "myReaction": my_reaction.value if my_reaction else None,
        "replyCount": reply_count,
        "createdAt": post.created_at,
        "updatedAt": post.created_at,
        "replies": root_replies,
        "author": {
            "id": None if post.is_anonymous else user.id,
            "name": "Anonymous" if post.is_anonymous else user.full_name,
        },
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
    }

@router.post("/buildings/{building_id}/forum/{post_id}/replies")
def create_building_forum_reply(
    building_id: int,
    post_id: int,
    payload: ForumReplyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    post = (
        db.query(ForumPost)
        .filter(
            ForumPost.id == post_id,
            ForumPost.building_id == building_id,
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
            "likeCount": reply.like_count,
            "dislikeCount": reply.dislike_count,
            "myReaction": None,
            "createdAt": reply.created_at,
            "author": {
                "id": current_user.id,
                "name": current_user.full_name,
            },
            "children": [],
        },
    }

@router.post("/buildings/{building_id}/forum/{post_id}/replies/{reply_id}/reaction")
def react_to_building_forum_reply(
    building_id: int,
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
        )
        .first()
    )

    if not post:
        raise HTTPException(status_code=404, detail="Forum post not found")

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

    if old_value == new_value:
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