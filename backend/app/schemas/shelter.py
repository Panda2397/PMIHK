from pydantic import BaseModel

class ShelterResourceUpdateItem(BaseModel):
    resourceType: str
    availableQuantity: int
    neededQuantity: int
    unit: str = "pcs"


class ShelterResourceUpdate(BaseModel):
    resources: list[ShelterResourceUpdateItem]


class ShelterSupplyOfferCreate(BaseModel):
    resourceType: str
    quantity: str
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

