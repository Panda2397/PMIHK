from fastapi import Depends, HTTPException, APIRouter   
from pydantic import BaseModel
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Session
from sqlalchemy.sql import func

from app.services.alert_service import create_alert
from app.core.database import Base, get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.shelter import Shelter
from app.models.shelter_resource import ShelterResource
from app.models.shelter_supply_offer import ShelterSupplyOffer
from app.schemas.shelter import ShelterResourceUpdate, ShelterSupplyOfferCreate, ShelterCreate, ShelterUpdate, ShelterOccupancyChange, ShelterCheckInOut, ShelterOfferStatusUpdate

router = APIRouter()

@router.get("/shelters")
def get_shelters(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    shelters = db.query(Shelter).order_by(Shelter.name.asc()).all()

    resources = db.query(ShelterResource).all()

    resources_by_shelter = {}

    for resource in resources:
        resources_by_shelter.setdefault(resource.shelter_id, []).append(resource)

    return {
        "items": [
            {
                "id": shelter.id,
                "isOwner": shelter.owner_id == current_user.id,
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
        owner_id=current_user.id,
        name=payload.name,
        district=payload.district,
        capacity=payload.capacity,
        current_occupancy=0,
        status="open",
        latitude=payload.latitude,
        longitude=payload.longitude,
    )

    db.add(shelter)

    create_alert(
        db=db,
        title=f"Shelter opened: {shelter.name}",
        content=(
            f"{shelter.name} is now available in {shelter.district}.\n\n"
            f"Capacity: {shelter.capacity} people."
        ),
        alert_type="Shelter",
        priority="Medium",
        created_by=current_user.id,
    )
    db.commit()
    db.refresh(shelter)

    return {
        "message": "Shelter created",
        "shelter": {
            "ownerId": shelter.owner_id,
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

    if shelter.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed to update this shelter")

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

@router.post("/shelters/{shelter_id}/enter")
def enter_shelter(
    shelter_id: int,
    payload: ShelterOccupancyChange,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shelter = db.query(Shelter).filter(Shelter.id == shelter_id).first()

    if not shelter:
        raise HTTPException(status_code=404, detail="Shelter not found")

    if shelter.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed to manage this shelter")

    if payload.count <= 0:
        raise HTTPException(status_code=400, detail="Count must be greater than 0")

    new_occupancy = shelter.current_occupancy + payload.count

    
    old_status = shelter.status
    if old_status != "full" and shelter.status == "full":
        create_alert(
            db=db,
            title=f"Shelter full: {shelter.name}",
            content=(
                f"{shelter.name} is now full.\n\n"
                "Please check nearby shelters on the emergency map."
            ),
            alert_type="Shelter",
            priority="High",
            created_by=current_user.id,
        )

    if new_occupancy > shelter.capacity:
        raise HTTPException(
            status_code=400,
            detail="Occupancy cannot exceed shelter capacity",
        )

    shelter.current_occupancy = new_occupancy

    if shelter.current_occupancy >= shelter.capacity:
        shelter.status = "full"
    else:
        shelter.status = "open"

    db.commit()
    db.refresh(shelter)

    return {
        "message": "Shelter occupancy increased",
        "shelter": {
            "id": shelter.id,
            "status": shelter.status,
            "capacity": shelter.capacity,
            "currentOccupancy": shelter.current_occupancy,
        },
    }

@router.post("/shelters/{shelter_id}/leave")
def leave_shelter(
    shelter_id: int,
    payload: ShelterOccupancyChange,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shelter = db.query(Shelter).filter(Shelter.id == shelter_id).first()

    if not shelter:
        raise HTTPException(status_code=404, detail="Shelter not found")

    if shelter.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed to manage this shelter")

    if payload.count <= 0:
        raise HTTPException(status_code=400, detail="Count must be greater than 0")

    shelter.current_occupancy = max(0, shelter.current_occupancy - payload.count)

    if shelter.status == "full" and shelter.current_occupancy < shelter.capacity:
        shelter.status = "open"

    db.commit()
    db.refresh(shelter)

    return {
        "message": "Shelter occupancy decreased",
        "shelter": {
            "id": shelter.id,
            "status": shelter.status,
            "capacity": shelter.capacity,
            "currentOccupancy": shelter.current_occupancy,
        },
    }

@router.post("/shelters/{shelter_id}/check-in")
def check_in_shelter(
    shelter_id: int,
    payload: ShelterCheckInOut,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shelter = db.query(Shelter).filter(Shelter.id == shelter_id).first()

    if not shelter:
        raise HTTPException(status_code=404, detail="Shelter not found")

    if payload.count <= 0:
        raise HTTPException(status_code=400, detail="Count must be greater than 0")

    new_occupancy = shelter.current_occupancy + payload.count

    if new_occupancy > shelter.capacity:
        raise HTTPException(status_code=400, detail="Shelter capacity exceeded")

    shelter.current_occupancy = new_occupancy
    shelter.status = "full" if shelter.current_occupancy >= shelter.capacity else "open"

    db.commit()
    db.refresh(shelter)

    return {
        "message": "Checked in",
        "shelter": {
            "id": shelter.id,
            "status": shelter.status,
            "capacity": shelter.capacity,
            "currentOccupancy": shelter.current_occupancy,
        },
    }

@router.post("/shelters/{shelter_id}/check-out")
def check_out_shelter(
    shelter_id: int,
    payload: ShelterCheckInOut,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shelter = db.query(Shelter).filter(Shelter.id == shelter_id).first()

    if not shelter:
        raise HTTPException(status_code=404, detail="Shelter not found")

    if payload.count <= 0:
        raise HTTPException(status_code=400, detail="Count must be greater than 0")

    shelter.current_occupancy = max(0, shelter.current_occupancy - payload.count)
    shelter.status = "open" if shelter.current_occupancy < shelter.capacity else "full"

    db.commit()
    db.refresh(shelter)

    return {
        "message": "Checked out",
        "shelter": {
            "id": shelter.id,
            "status": shelter.status,
            "capacity": shelter.capacity,
            "currentOccupancy": shelter.current_occupancy,
        },
    }

@router.get("/shelters/dashboard/owner-offers")
def get_owner_shelter_offers(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shelters = (
        db.query(Shelter)
        .filter(Shelter.owner_id == current_user.id)
        .order_by(Shelter.name.asc())
        .all()
    )

    result = []

    for shelter in shelters:
        rows = (
            db.query(ShelterSupplyOffer, User)
            .join(User, ShelterSupplyOffer.user_id == User.id)
            .filter(ShelterSupplyOffer.shelter_id == shelter.id)
            .order_by(ShelterSupplyOffer.created_at.desc())
            .all()
        )

        result.append(
            {
                "shelterId": shelter.id,
                "shelterName": shelter.name,
                "offers": [
                    {
                        "id": offer.id,
                        "shelterId": shelter.id,
                        "shelterName": shelter.name,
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
                ],
            }
        )

    return {"items": result}

@router.get("/shelters/dashboard/my-offers")
def get_my_supply_offers(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(ShelterSupplyOffer, Shelter)
        .join(Shelter, ShelterSupplyOffer.shelter_id == Shelter.id)
        .filter(ShelterSupplyOffer.user_id == current_user.id)
        .order_by(ShelterSupplyOffer.created_at.desc())
        .all()
    )

    return {
        "items": [
            {
                "id": offer.id,
                "shelterId": shelter.id,
                "shelterName": shelter.name,
                "resourceType": offer.resource_type,
                "quantity": offer.quantity,
                "availabilityTime": offer.availability_time,
                "note": offer.note,
                "status": offer.status,
                "createdAt": offer.created_at,
            }
            for offer, shelter in rows
        ]
    }

@router.patch("/shelters/offers/{offer_id}/status")
def update_supply_offer_status(
    offer_id: int,
    payload: ShelterOfferStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    allowed_statuses = {"pending", "accepted", "rejected", "completed"}

    if payload.status not in allowed_statuses:
        raise HTTPException(status_code=400, detail="Invalid offer status")

    result = (
        db.query(ShelterSupplyOffer, Shelter)
        .join(Shelter, ShelterSupplyOffer.shelter_id == Shelter.id)
        .filter(ShelterSupplyOffer.id == offer_id)
        .first()
    )

    if not result:
        raise HTTPException(status_code=404, detail="Offer not found")

    offer, shelter = result

    if shelter.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed")

    old_status = offer.status
    offer.status = payload.status

    if payload.status == "completed" and old_status != "completed":
        resource = (
            db.query(ShelterResource)
            .filter(
                ShelterResource.shelter_id == shelter.id,
                ShelterResource.resource_type == offer.resource_type,
            )
            .first()
        )

        if resource:
            resource.available_quantity += offer.quantity
        else:
            db.add(
                ShelterResource(
                    shelter_id=shelter.id,
                    resource_type=offer.resource_type,
                    available_quantity=offer.quantity,
                    needed_quantity=0,
                )
            )

    db.commit()
    db.refresh(offer)

    return {
        "message": "Offer status updated",
        "offer": {
            "id": offer.id,
            "status": offer.status,
        },
    }