from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, UniqueConstraint
from sqlalchemy.sql import func
from app.core.database import Base

class EmergencyStatus(Base):
    __tablename__ = "emergency_statuses"

    id = Column(Integer, primary_key=True, index=True)

    building_id = Column(Integer, ForeignKey("buildings.id"), nullable=False)
    block_id = Column(Integer, ForeignKey("building_blocks.id"), nullable=False)

    floor = Column(Integer, nullable=False)
    room_number = Column(String, nullable=False)

    status = Column(String, nullable=False, default="Unconfirmed")

    resident_count = Column(Integer, nullable=True)
    adult_count = Column(Integer, nullable=True)
    child_count = Column(Integer, nullable=True)
    elderly_count = Column(Integer, nullable=True)
    disabled_count = Column(Integer, nullable=True)
    animal_count = Column(Integer, nullable=True)

    message = Column(Text, nullable=True)
    updated_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    __table_args__ = (
        UniqueConstraint(
            "building_id",
            "block_id",
            "floor",
            "room_number",
            name="uq_emergency_status_room",
        ),
    )