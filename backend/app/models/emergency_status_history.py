from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.sql import func

from app.core.database import Base


class EmergencyStatusHistory(Base):
    __tablename__ = "emergency_status_histories"

    id = Column(Integer, primary_key=True, index=True)

    emergency_status_id = Column(
        Integer,
        ForeignKey("emergency_statuses.id"),
        nullable=False,
    )

    building_id = Column(Integer, ForeignKey("buildings.id"), nullable=False)
    block_id = Column(Integer, ForeignKey("building_blocks.id"), nullable=False)

    floor = Column(Integer, nullable=False)
    room_number = Column(String, nullable=False)

    status = Column(String, nullable=False)

    resident_count = Column(Integer, nullable=True)
    adult_count = Column(Integer, nullable=True)
    child_count = Column(Integer, nullable=True)
    elderly_count = Column(Integer, nullable=True)
    disabled_count = Column(Integer, nullable=True)
    animal_count = Column(Integer, nullable=True)

    message = Column(Text, nullable=True)

    updated_by = Column(Integer, ForeignKey("users.id"), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())