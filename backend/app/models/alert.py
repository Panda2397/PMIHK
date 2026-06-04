# app/models/alert.py

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, Boolean
from sqlalchemy.sql import func

from app.core.database import Base


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)

    alert_type = Column(String, nullable=False, default="Emergency")
    priority = Column(String, nullable=False, default="High")

    building_id = Column(Integer, ForeignKey("buildings.id"), nullable=True)
    block_id = Column(Integer, ForeignKey("building_blocks.id"), nullable=True)

    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)

    is_active = Column(Boolean, nullable=False, default=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())