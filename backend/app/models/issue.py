# app/models/issue.py

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.sql import func

from app.core.database import Base


class Issue(Base):
    __tablename__ = "issues"

    id = Column(Integer, primary_key=True, index=True)

    building_id = Column(Integer, ForeignKey("buildings.id"), nullable=False)
    block_id = Column(Integer, ForeignKey("building_blocks.id"), nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)


    is_emergency = Column(Boolean, nullable=False, default=False)
    people_affected = Column(String, nullable=True)
    
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    issue_type = Column(String, nullable=False)
    urgency = Column(String, nullable=False, default="Medium")
    location_note = Column(String, nullable=True)

    is_anonymous = Column(Boolean, nullable=False, default=False)
    is_solved = Column(Boolean, nullable=False, default=False)

    same_issue_count = Column(Integer, nullable=False, default=0)
    image_url = Column(String, nullable=True)

    parent_issue_id = Column(Integer, ForeignKey("issues.id"), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )