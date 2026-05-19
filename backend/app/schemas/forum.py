from pydantic import BaseModel
from datetime import datetime


class ForumPostCreate(BaseModel):
    title: str
    content: str
    postType: str = "discussion"
    isAnonymous: bool = False


class ForumPostResponse(BaseModel):
    id: int
    buildingId: int
    blockId: int | None
    title: str
    content: str
    postType: str
    isAnonymous: bool
    createdAt: datetime