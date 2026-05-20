# app/models/forum_reaction.py

from sqlalchemy import Column, ForeignKey, Integer, UniqueConstraint

from app.core.database import Base


class ForumPostReaction(Base):
    __tablename__ = "forum_post_reactions"

    id = Column(Integer, primary_key=True, index=True)
    post_id = Column(Integer, ForeignKey("forum_posts.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    value = Column(Integer, nullable=False)

    __table_args__ = (
        UniqueConstraint("post_id", "user_id", name="uq_post_user_reaction"),
    )


class ForumReplyReaction(Base):
    __tablename__ = "forum_reply_reactions"

    id = Column(Integer, primary_key=True, index=True)
    reply_id = Column(Integer, ForeignKey("forum_replies.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    value = Column(Integer, nullable=False)

    __table_args__ = (
        UniqueConstraint("reply_id", "user_id", name="uq_reply_user_reaction"),
    )