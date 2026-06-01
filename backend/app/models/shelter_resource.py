from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, func, UniqueConstraint
from sqlalchemy.ext.declarative import declarative_base 

from app.core.database import Base

class ShelterResource(Base):
    __tablename__ = "shelter_resources"

    id = Column(Integer, primary_key=True, index=True)
    shelter_id = Column(Integer, ForeignKey("shelters.id"), nullable=False)

    resource_type = Column(String, nullable=False)
    available_quantity = Column(Integer, nullable=False, default=0)
    needed_quantity = Column(Integer, nullable=False, default=0)
    unit = Column(String, nullable=False, default="pcs")

    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    __table_args__ = (
        UniqueConstraint("shelter_id", "resource_type", name="uq_shelter_resource_type"),
    )