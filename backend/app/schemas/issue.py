from pydantic import BaseModel
from datetime import datetime


class IssueCreate(BaseModel):
    title: str
    description: str
    issueType: str
    urgency: str = "medium"
    floor: str | None = None
    isAnonymous: bool = False
    locationNote: str | None = None
    imageUrls: list[str] = []


class IssueResponse(BaseModel):
    id: int
    buildingId: int
    blockId: int | None
    title: str
    description: str
    issueType: str
    urgency: str
    isSolved: bool
    isAnonymous: bool
    locationNote: str | None
    imageUrl: str | None
    sameIssueCount: int
    createdAt: datetime
    updatedAt: datetime | None

class IssueStatusUpdate(BaseModel):
    isSolved: bool


class IssueReplyCreate(BaseModel):
    content: str