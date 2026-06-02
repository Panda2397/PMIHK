from pydantic import BaseModel
from sqlalchemy import Integer

class ShelterResourceUpdateItem(BaseModel):
    resourceType: str
    availableQuantity: int
    neededQuantity: int
    unit: str = "pcs"


class ShelterResourceUpdate(BaseModel):
    resources: list[ShelterResourceUpdateItem]


class ShelterSupplyOfferCreate(BaseModel):
    resourceType: str
    quantity: int
    availabilityTime: str | None = None
    note: str | None = None

    # app/schemas/shelter.py

from pydantic import BaseModel


class ShelterCreate(BaseModel):
    name: str
    district: str
    capacity: int
    latitude: float | None = None
    longitude: float | None = None

class ShelterUpdate(BaseModel):
    name: str
    district: str
    capacity: int
    currentOccupancy: int
    status: str
    latitude: float | None = None
    longitude: float | None = None


class ShelterOccupancyChange(BaseModel):
    count: int = 1

class ShelterCheckInOut(BaseModel):
    count: int = 1

class ShelterOfferStatusUpdate(BaseModel):
    status: str