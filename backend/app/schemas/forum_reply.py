from pydantic import BaseModel


class ForumReplyCreate(BaseModel):
    content: str
    parentReplyId: int | None = None