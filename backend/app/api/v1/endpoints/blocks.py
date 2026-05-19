from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.building import Building
from app.models.building_block import BuildingBlock
from app.models.issue import Issue
from app.models.forum import ForumPost
from app.schemas.issue import IssueCreate
from app.schemas.forum import ForumPostCreate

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
    block = get_block_or_404(db, building_id, block_id)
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
        "name": block.name_en,
        "nameZhHant": block.name_zh_hant,
        "summary": {
            "activeIssues": active_issues,
            "forumPosts": forum_posts,
        },
    }


@router.get("/buildings/{building_id}/blocks/{block_id}/issues")
def get_block_issues(
    building_id: int,
    block_id: int,
    status: str = Query("all"),
    issue_type: str | None = None,
    page: int = 1,
    page_size: int = 20,
    db: Session = Depends(get_db),
):
    get_block_or_404(db, building_id, block_id)

    query = db.query(Issue).filter(
        Issue.building_id == building_id,
        Issue.block_id == block_id,
    )

    if status == "open":
        query = query.filter(Issue.is_solved == False)
    elif status == "solved":
        query = query.filter(Issue.is_solved == True)

    if issue_type:
        query = query.filter(Issue.issue_type == issue_type)

    total = query.count()

    issues = (
        query.order_by(Issue.updated_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return {
        "items": [
            {
                "id": issue.id,
                "buildingId": issue.building_id,
                "blockId": issue.block_id,
                "title": issue.title,
                "description": issue.description,
                "issueType": issue.issue_type,
                "urgency": issue.urgency,
                "isSolved": issue.is_solved,
                "createdAt": issue.created_at,
                "updatedAt": issue.updated_at,
            }
            for issue in issues
        ],
        "page": page,
        "pageSize": page_size,
        "total": total,
    }


@router.post("/buildings/{building_id}/blocks/{block_id}/issues")
def create_block_issue(
    building_id: int,
    block_id: int,
    payload: IssueCreate,
    db: Session = Depends(get_db),
):
    get_block_or_404(db, building_id, block_id)

    # TEMP until auth is connected
    current_user_id = 1

    issue = Issue(
        building_id=building_id,
        block_id=block_id,
        user_id=current_user_id,
        title=payload.title,
        description=payload.description,
        issue_type=payload.issueType,
        urgency=payload.urgency,
        is_solved=False,
    )

    db.add(issue)
    db.commit()
    db.refresh(issue)

    return {
        "message": "Block issue created",
        "issue": {
            "id": issue.id,
            "buildingId": issue.building_id,
            "blockId": issue.block_id,
            "title": issue.title,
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
):
    get_block_or_404(db, building_id, block_id)

    query = db.query(ForumPost).filter(
        ForumPost.building_id == building_id,
        ForumPost.block_id == block_id,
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

    return {
        "items": [
            {
                "id": post.id,
                "buildingId": post.building_id,
                "blockId": post.block_id,
                "title": post.title,
                "content": post.content,
                "postType": post.post_type,
                "isAnonymous": post.is_anonymous,
                "createdAt": post.created_at,
            }
            for post in posts
        ],
        "page": page,
        "pageSize": page_size,
        "total": total,
    }


@router.post("/buildings/{building_id}/blocks/{block_id}/forum")
def create_block_forum_post(
    building_id: int,
    block_id: int,
    payload: ForumPostCreate,
    db: Session = Depends(get_db),
):
    get_block_or_404(db, building_id, block_id)

    # TEMP until auth is connected
    current_user_id = 1

    post = ForumPost(
        building_id=building_id,
        block_id=block_id,
        user_id=current_user_id,
        title=payload.title,
        content=payload.content,
        post_type=payload.postType,
        is_anonymous=payload.isAnonymous,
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
        },
    }