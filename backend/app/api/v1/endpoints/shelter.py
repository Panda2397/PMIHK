from fastapi import Depends, HTTPException, APIRouter   
from pydantic import BaseModel
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Session
from sqlalchemy.sql import func

from app.core.database import Base, get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.shelter import Shelter
from app.models.shelter_resource import ShelterResource
from app.models.shelter_supply_offer import ShelterSupplyOffer
from app.schemas.shelter import ShelterResourceUpdate, ShelterSupplyOfferCreate, ShelterCreate, ShelterUpdate

router = APIRouter()

@router.get("/shelters")
def get_shelters(db: Session = Depends(get_db)):
    shelters = db.query(Shelter).order_by(Shelter.name.asc()).all()

    resources = db.query(ShelterResource).all()

    resources_by_shelter = {}

    for resource in resources:
        resources_by_shelter.setdefault(resource.shelter_id, []).append(resource)

    return {
        "items": [
            {
                "id": shelter.id,
                "name": shelter.name,
                "district": shelter.district,
                "status": shelter.status,
                "capacity": shelter.capacity,
                "currentOccupancy": shelter.current_occupancy,
                "latitude": shelter.latitude,
                "longitude": shelter.longitude,
                "materials": [
                    {
                        "type": resource.resource_type,
                        "available": resource.available_quantity,
                        "needed": resource.needed_quantity,
                        "unit": resource.unit,
                    }
                    for resource in resources_by_shelter.get(shelter.id, [])
                ],
            }
            for shelter in shelters
        ]
    }
@router.post("/shelters")
def create_shelter(
    payload: ShelterCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shelter = Shelter(
        name=payload.name,
        district=payload.district,
        capacity=payload.capacity,
        current_occupancy=0,
        status="open",
        latitude=payload.latitude,
        longitude=payload.longitude,
    )

    db.add(shelter)
    db.commit()
    db.refresh(shelter)

    return {
        "message": "Shelter created",
        "shelter": {
            "id": shelter.id,
            "name": shelter.name,
            "district": shelter.district,
            "status": shelter.status,
            "capacity": shelter.capacity,
            "currentOccupancy": shelter.current_occupancy,
            "latitude": shelter.latitude,
            "longitude": shelter.longitude,

        },
}

@router.put("/shelters/{shelter_id}")
def update_shelter(
    shelter_id: int,
    payload: ShelterUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shelter = (
        db.query(Shelter)
        .filter(Shelter.id == shelter_id)
        .first()
    )

    if not shelter:
        raise HTTPException(
            status_code=404,
            detail="Shelter not found",
        )

    shelter.name = payload.name
    shelter.district = payload.district
    shelter.capacity = payload.capacity
    shelter.current_occupancy = payload.currentOccupancy
    shelter.latitude = payload.latitude
    shelter.longitude = payload.longitude
    shelter.status = payload.status

    db.commit()
    db.refresh(shelter)

    return {
        "message": "Shelter updated",
        "shelter": {
            "id": shelter.id,
            "name": shelter.name,
            "district": shelter.district,
            "status": shelter.status,
            "capacity": shelter.capacity,
            "currentOccupancy": shelter.current_occupancy,
            "latitude": shelter.latitude,
            "longitude": shelter.longitude,
            "materials": [
                {
                    "type": item.resource_type,
                    "available": item.available_quantity,
                    "needed": item.needed_quantity,
                    "unit": item.unit,
                }
                for item in shelter.resources
            ],
        },
    }


@router.delete("/shelters/{shelter_id}")
def delete_shelter(
    shelter_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shelter = (
        db.query(Shelter)
        .filter(Shelter.id == shelter_id)
        .first()
    )

    if not shelter:
        raise HTTPException(
            status_code=404,
            detail="Shelter not found",
        )

    db.delete(shelter)
    db.commit()

    return {
        "message": "Shelter deleted",
    }

@router.get("/shelters/{shelter_id}")
def get_shelter_detail(
    shelter_id: int,
    db: Session = Depends(get_db),
):
    shelter = db.query(Shelter).filter(Shelter.id == shelter_id).first()

    if not shelter:
        raise HTTPException(status_code=404, detail="Shelter not found")

    resources = (
        db.query(ShelterResource)
        .filter(ShelterResource.shelter_id == shelter_id)
        .order_by(ShelterResource.resource_type.asc())
        .all()
    )

    return {
        "id": shelter.id,
        "name": shelter.name,
        "district": shelter.district,
        "status": shelter.status,
        "capacity": shelter.capacity,
        "currentOccupancy": shelter.current_occupancy,
        "materials": [
            {
                "type": item.resource_type,
                "available": item.available_quantity,
                "needed": item.needed_quantity,
                "unit": item.unit,
            }
            for item in resources
        ],
    }

@router.put("/shelters/{shelter_id}/resources")
def update_shelter_resources(
    shelter_id: int,
    payload: ShelterResourceUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shelter = db.query(Shelter).filter(Shelter.id == shelter_id).first()

    if not shelter:
        raise HTTPException(status_code=404, detail="Shelter not found")

    # TODO: check current_user role == shelter_manager/admin

    for item in payload.resources:
        resource = (
            db.query(ShelterResource)
            .filter(
                ShelterResource.shelter_id == shelter_id,
                ShelterResource.resource_type == item.resourceType,
            )
            .first()
        )

        if resource:
            resource.available_quantity = item.availableQuantity
            resource.needed_quantity = item.neededQuantity
            resource.unit = item.unit
        else:
            db.add(
                ShelterResource(
                    shelter_id=shelter_id,
                    resource_type=item.resourceType,
                    available_quantity=item.availableQuantity,
                    needed_quantity=item.neededQuantity,
                    unit=item.unit,
                )
            )

    db.commit()

    return {"message": "Shelter resources updated"}


@router.post("/shelters/{shelter_id}/offers")
def create_shelter_supply_offer(
    shelter_id: int,
    payload: ShelterSupplyOfferCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shelter = db.query(Shelter).filter(Shelter.id == shelter_id).first()

    if not shelter:
        raise HTTPException(status_code=404, detail="Shelter not found")

    offer = ShelterSupplyOffer(
        shelter_id=shelter_id,
        user_id=current_user.id,
        resource_type=payload.resourceType,
        quantity=payload.quantity,
        availability_time=payload.availabilityTime,
        note=payload.note,
    )

    db.add(offer)
    db.commit()
    db.refresh(offer)

    return {
        "message": "Supply offer submitted",
        "offer": {
            "id": offer.id,
            "shelterId": offer.shelter_id,
            "resourceType": offer.resource_type,
            "quantity": offer.quantity,
            "status": offer.status,
        },
    }


@router.get("/shelters/{shelter_id}/offers")
def get_shelter_supply_offers(
    shelter_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shelter = db.query(Shelter).filter(Shelter.id == shelter_id).first()

    if not shelter:
        raise HTTPException(status_code=404, detail="Shelter not found")

    # TODO: check current_user role == shelter_manager/admin

    rows = (
        db.query(ShelterSupplyOffer, User)
        .join(User, ShelterSupplyOffer.user_id == User.id)
        .filter(ShelterSupplyOffer.shelter_id == shelter_id)
        .order_by(ShelterSupplyOffer.created_at.desc())
        .all()
    )

    return {
        "items": [
            {
                "id": offer.id,
                "resourceType": offer.resource_type,
                "quantity": offer.quantity,
                "availabilityTime": offer.availability_time,
                "note": offer.note,
                "status": offer.status,
                "createdAt": offer.created_at,
                "user": {
                    "id": user.id,
                    "name": user.full_name,
                },
            }
            for offer, user in rows
        ]
    }