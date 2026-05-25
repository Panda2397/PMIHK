from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.models.building_block import BuildingBlock
from app.core.dependencies import get_db
from app.models.issue import Issue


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
        db.query(Issue)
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
                "isSolved": issue.is_solved,
                "imageUrl": issue.image_url,
                "sameIssueCount": issue.same_issue_count,
            }
            for issue in issues
        ]
    }