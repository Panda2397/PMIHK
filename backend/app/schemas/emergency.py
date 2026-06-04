from pydantic import BaseModel


class EmergencyIncidentStatusUpdate(BaseModel):
    status: str