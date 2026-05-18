from sqlalchemy import Boolean, Column, DECIMAL, Integer, String, Text
from app.core.database import Base
from sqlalchemy.orm import relationship


class Building(Base):
    __tablename__ = "buildings"

    id = Column(Integer, primary_key=True, index=True)

    name_en = Column(String, nullable=False)
    name_zh_hant = Column(String, nullable=True)
    name_zh_hans = Column(String, nullable=True)

    district_en = Column(String, nullable=True)
    district_zh_hant = Column(String, nullable=True)

    region_en = Column(String, nullable=True)
    region_zh_hant = Column(String, nullable=True)

    latitude = Column(DECIMAL(10, 7), nullable=False)
    longitude = Column(DECIMAL(10, 7), nullable=False)

    estate_type_en = Column(String, nullable=True)
    year_of_intake = Column(String, nullable=True)
    block_types_en = Column(Text, nullable=True)
    number_of_blocks = Column(Integer, nullable=True)
    block_names_en = Column(Text, nullable=True)

    risk_level = Column(String, default="low")
    is_affected = Column(Boolean, default=False)

    source = Column(String, default="Hong Kong Housing Authority")

    blocks = relationship(
    "BuildingBlock",
    back_populates="building",
    cascade="all, delete-orphan",
)
    
from app.models.building_block import BuildingBlock