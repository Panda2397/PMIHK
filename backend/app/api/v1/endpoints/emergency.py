from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.schemas.emergency import EmergencyIncidentStatusUpdate
from app.core.database import get_db
from app.models.emergency_incident import EmergencyIncident
from app.models.app_status import AppStatus
from app.models.user import User
from app.core.dependencies import get_current_user
from app.models.building_block import BuildingBlock
from app.models.emergency_status import EmergencyStatus
from app.schemas.emergency_status import EmergencyStatusUpdate
from app.models.emergency_status_history import EmergencyStatusHistory

router = APIRouter()

@router.patch("/emergency/incidents/{incident_id}/status")
def update_emergency_incident_status(
    incident_id: int,
    payload: EmergencyIncidentStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if payload.status not in {"active", "resolved"}:
        raise HTTPException(status_code=400, detail="Invalid status")

    incident = (
        db.query(EmergencyIncident)
        .filter(EmergencyIncident.id == incident_id)
        .first()
    )

    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    incident.status = payload.status

    db.flush()

    active_count = (
        db.query(EmergencyIncident)
        .filter(EmergencyIncident.status == "active")
        .count()
    )

    if active_count == 0:
        app_status = db.query(AppStatus).filter(AppStatus.id == 1).first()

        if app_status:
            app_status.mode = "normal"
            app_status.message = None

    db.commit()
    db.refresh(incident)

    return {
        "message": "Incident status updated",
        "incident": {
            "id": incident.id,
            "status": incident.status,
        },
        "remainingActiveIncidents": active_count,
        "appMode": "normal" if active_count == 0 else "emergency",
    }

@router.get("/buildings/{building_id}/blocks/{block_id}/emergency-status")
def get_block_emergency_statuses(
    building_id: int,
    block_id: int,
    db: Session = Depends(get_db),
):
    block = (
        db.query(BuildingBlock)
        .filter(
            BuildingBlock.id == block_id,
            BuildingBlock.building_id == building_id,
        )
        .first()
    )

    if not block:
        raise HTTPException(status_code=404, detail="Block not found")

    rows = (
        db.query(EmergencyStatus, User)
        .outerjoin(User, EmergencyStatus.updated_by == User.id)
        .filter(
            EmergencyStatus.building_id == building_id,
            EmergencyStatus.block_id == block_id,
        )
        .order_by(
            EmergencyStatus.floor.asc(),
            EmergencyStatus.room_number.asc(),
        )
        .all()
    )

    return {
        "items": [
            {
                "id": status.id,
                "buildingId": status.building_id,
                "blockId": status.block_id,
                "blockName": block.name_en,
                "floor": status.floor,
                "roomNumber": status.room_number,
                "status": status.status,
                "residentCount": status.resident_count,
                "adultCount": status.adult_count,
                "childCount": status.child_count,
                "elderlyCount": status.elderly_count,
                "disabledCount": status.disabled_count,
                "animalCount": status.animal_count,
                "message": status.message,
                "updatedBy": user.full_name if user else None,
                "updatedAt": status.updated_at,
            }
            for status, user in rows
        ]
    }

@router.post("/buildings/{building_id}/blocks/{block_id}/emergency-status")
def upsert_room_emergency_status(
    building_id: int,
    block_id: int,
    payload: EmergencyStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    allowed_statuses = {
        "Unconfirmed",
        "Safe",
        "Need Assistance",
        "Trapped",
        "Evacuated",
    }

    if payload.status not in allowed_statuses:
        raise HTTPException(status_code=400, detail="Invalid status")

    if payload.floor <= 0:
        raise HTTPException(status_code=400, detail="Invalid floor")

    room_number = payload.roomNumber.strip()

    if not room_number:
        raise HTTPException(status_code=400, detail="Room number is required")

    block = (
        db.query(BuildingBlock)
        .filter(
            BuildingBlock.id == block_id,
            BuildingBlock.building_id == building_id,
        )
        .first()
    )

    if not block:
        raise HTTPException(status_code=404, detail="Block not found")

    status_row = (
        db.query(EmergencyStatus)
        .filter(
            EmergencyStatus.building_id == building_id,
            EmergencyStatus.block_id == block_id,
            EmergencyStatus.floor == payload.floor,
            EmergencyStatus.room_number == room_number,
        )
        .first()
    )

    if not status_row:
        status_row = EmergencyStatus(
            building_id=building_id,
            block_id=block_id,
            floor=payload.floor,
            room_number=room_number,
        )
        db.add(status_row)

    status_row.status = payload.status
    status_row.resident_count = payload.residentCount
    status_row.adult_count = payload.adultCount
    status_row.child_count = payload.childCount
    status_row.elderly_count = payload.elderlyCount
    status_row.disabled_count = payload.disabledCount
    status_row.animal_count = payload.animalCount
    status_row.message = payload.message
    status_row.updated_by = current_user.id

    db.flush()

    history = EmergencyStatusHistory(
        emergency_status_id=status_row.id,
        building_id=building_id,
        block_id=block_id,
        floor=status_row.floor,
        room_number=status_row.room_number,
        status=status_row.status,
        resident_count=status_row.resident_count,
        adult_count=status_row.adult_count,
        child_count=status_row.child_count,
        elderly_count=status_row.elderly_count,
        disabled_count=status_row.disabled_count,
        animal_count=status_row.animal_count,
        message=status_row.message,
        updated_by=current_user.id,
    )

    db.add(history)
    db.commit()
    db.refresh(status_row)

    return {
        "message": "Room emergency status updated",
        "status": {
            "id": status_row.id,
            "buildingId": status_row.building_id,
            "blockId": status_row.block_id,
            "blockName": block.name_en,
            "floor": status_row.floor,
            "roomNumber": status_row.room_number,
            "status": status_row.status,
            "residentCount": status_row.resident_count,
            "adultCount": status_row.adult_count,
            "childCount": status_row.child_count,
            "elderlyCount": status_row.elderly_count,
            "disabledCount": status_row.disabled_count,
            "animalCount": status_row.animal_count,
            "message": status_row.message,
            "updatedBy": current_user.full_name,
            "updatedAt": status_row.updated_at,
        },
    }

@router.get("/buildings/{building_id}/emergency-status/summary")
def get_building_emergency_status_summary(
    building_id: int,
    db: Session = Depends(get_db),
):
    rows = (
        db.query(EmergencyStatus)
        .filter(EmergencyStatus.building_id == building_id)
        .all()
    )

    return {
        "buildingId": building_id,
        "safe": len([row for row in rows if row.status == "Safe"]),
        "needAssistance": len(
            [row for row in rows if row.status == "Need Assistance"]
        ),
        "trapped": len([row for row in rows if row.status == "Trapped"]),
        "evacuated": len([row for row in rows if row.status == "Evacuated"]),
        "unconfirmed": len([row for row in rows if row.status == "Unconfirmed"]),
        "totalReported": len(rows),
    }