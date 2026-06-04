# app/schemas/emergency_status.py

from pydantic import BaseModel


class EmergencyStatusUpdate(BaseModel):
    floor: int
    roomNumber: str
    status: str

    residentCount: int | None = None
    adultCount: int | None = None
    childCount: int | None = None
    elderlyCount: int | None = None
    disabledCount: int | None = None
    animalCount: int | None = None

    message: str | None = None