from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.core.database import Base


class BuildingBlock(Base):
    __tablename__ = "building_blocks"

    id = Column(Integer, primary_key=True, index=True)

    building_id = Column(
        Integer,
        ForeignKey("buildings.id", ondelete="CASCADE"),
        nullable=False,
    )

    name_en = Column(String, nullable=False)

    name_zh_hant = Column(String, nullable=True)

    name_zh_hans = Column(String, nullable=True)

    building = relationship("Building", back_populates="blocks")