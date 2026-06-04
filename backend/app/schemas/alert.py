# app/schemas/alert.py

from pydantic import BaseModel


class AlertCreate(BaseModel):
    title: str
    content: str
    alertType: str = "Emergency"
    priority: str = "High"
    buildingId: int | None = None
    blockId: int | None = None


class AlertStatusUpdate(BaseModel):
    isActive: bool