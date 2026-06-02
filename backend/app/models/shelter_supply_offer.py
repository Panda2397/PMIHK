from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, func
from app.core.database import Base

class ShelterSupplyOffer(Base):
    __tablename__ = "shelter_supply_offers"

    id = Column(Integer, primary_key=True, index=True)
    shelter_id = Column(Integer, ForeignKey("shelters.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    resource_type = Column(String, nullable=False)
    quantity = Column(Integer, nullable=False)
    availability_time = Column(String, nullable=True)
    note = Column(Text, nullable=True)

    status = Column(String, nullable=False, default="pending")
    created_at = Column(DateTime(timezone=True), server_default=func.now())