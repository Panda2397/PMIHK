from pydantic import BaseModel
from datetime import datetime


class IssueCreate(BaseModel):
    title: str
    description: str
    issueType: str
    urgency: str = "medium"
    floor: str | None = None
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
    createdAt: datetime
    updatedAt: datetime | None