from fastapi import APIRouter, Depends
from app.core.dependencies import get_current_user 
from app.models.user import User
from app.core.database import get_db

from sqlalchemy.orm import Session

from app.models.issue import Issue
from app.models.issue_reply import IssueReply
from app.models.building import Building
from app.models.building_block import BuildingBlock
from app.schemas.issue import IssueReplyCreate, IssueStatusUpdate
from app.models.issue_confirmation import IssueConfirmation

from app.models.shelter import Shelter
from app.models.shelter_resource import ShelterResource
from app.models.shelter_supply_offer import ShelterSupplyOffer
from app.models.forum import ForumPost
from app.models.forum_reply import ForumReply


router = APIRouter()

@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "fullName": current_user.full_name,
        "email": current_user.email,
        "phone": current_user.phone,
        "role": current_user.role,
        "isVerified": current_user.is_verified,
    }

@router.get("/me/reports")
def get_my_reports(
    status: str = "all",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = (
        db.query(Issue, Building, BuildingBlock)
        .join(Building, Issue.building_id == Building.id)
        .outerjoin(BuildingBlock, Issue.block_id == BuildingBlock.id)
        .filter(Issue.user_id == current_user.id)
    )

    if status == "solved":
        query = query.filter(Issue.is_solved == True)

    if status == "unsolved":
        query = query.filter(Issue.is_solved == False)

    rows = query.order_by(Issue.updated_at.desc()).all()

    return {
        "items": [
            {
                "id": issue.id,
                "title": issue.title,
                "description": issue.description,
                "issueType": issue.issue_type,
                "isSolved": issue.is_solved,
                "isEmergency": issue.is_emergency,
                "buildingId": issue.building_id,
                "buildingName": building.name_en,
                "blockId": issue.block_id,
                "blockName": block.name_en if block else None,
                "imageUrl": issue.image_url,
                "createdAt": issue.created_at,
                "updatedAt": issue.updated_at,
            }
            for issue, building, block in rows
        ]
    }

@router.get("/me/profile")
def get_my_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    reports_count = (
        db.query(Issue)
        .filter(Issue.user_id == current_user.id)
        .count()
    )

    unsolved_reports_count = (
        db.query(Issue)
        .filter(
            Issue.user_id == current_user.id,
            Issue.is_solved == False,
        )
        .count()
    )

    forum_posts_count = (
        db.query(ForumPost)
        .filter(ForumPost.user_id == current_user.id)
        .count()
    )

    forum_replies_count = (
        db.query(ForumReply)
        .filter(ForumReply.user_id == current_user.id)
        .count()
    )

    shelter_offers_count = (
        db.query(ShelterSupplyOffer)
        .filter(ShelterSupplyOffer.user_id == current_user.id)
        .count()
    )

    return {
        "user": {
            "id": current_user.id,
            "fullName": current_user.full_name,
            "email": current_user.email,
            "phone": current_user.phone,
            "role": current_user.role,
            "isVerified": current_user.is_verified,
        },
        "stats": {
            "reports": reports_count,
            "unsolvedReports": unsolved_reports_count,
            "forumPosts": forum_posts_count,
            "forumReplies": forum_replies_count,
            "shelterOffers": shelter_offers_count,
        },
    }