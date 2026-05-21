from sqlalchemy import Column, ForeignKey, Integer, String, Text, Boolean, DateTime
from sqlalchemy.sql import func
from app.core.database import Base
from sqlalchemy import text

class ForumPost(Base):
    __tablename__ = "forum_posts"

    id = Column(Integer, primary_key=True, index=True)

    building_id = Column(Integer, ForeignKey("buildings.id"), nullable=False)
    block_id = Column(Integer, ForeignKey("building_blocks.id"), nullable=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    post_type = Column(String, default="discussion")
    is_anonymous = Column(Boolean, default=False)

    image_url = Column(String, nullable=True)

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