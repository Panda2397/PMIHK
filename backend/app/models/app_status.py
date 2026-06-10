from sqlalchemy import Column, Integer, String, DateTime, func
from app.core.database import Base

class AppStatus(Base):
    __tablename__ = "app_status"

    id = Column(Integer, primary_key=True, index=True)
    mode = Column(String, nullable=False, default="normal")
    message = Column(String, nullable=True)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    emergency_version = Column(
        Integer,
        default=0,
    )