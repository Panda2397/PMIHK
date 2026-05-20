from sqlalchemy import Column, DateTime, ForeignKey, Integer, Text
from sqlalchemy.sql import func
from sqlalchemy import text

from app.core.database import Base


class ForumReply(Base):
    __tablename__ = "forum_replies"

    id = Column(Integer, primary_key=True, index=True)

    post_id = Column(Integer, ForeignKey("forum_posts.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    parent_reply_id = Column(
        Integer,
        ForeignKey("forum_replies.id"),
        nullable=True,
    )

    content = Column(Text, nullable=False)

    like_count = Column(
        Integer,
        nullable=False,
        server_default=text("0"),
    )

    dislike_count = Column(
        Integer,
        nullable=False,
        server_default=text("0"),
    )

    created_at = Column(DateTime(timezone=True), server_default=func.now())