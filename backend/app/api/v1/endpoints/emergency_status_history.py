from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.emergency_status_history import EmergencyStatusHistory
from app.models.user import User

router = APIRouter()

@router.get("/buildings/{building_id}/blocks/{block_id}/emergency-status/history")
def get_room_emergency_status_history(
    building_id: int,
    block_id: int,
    floor: int,
    roomNumber: str,
    db: Session = Depends(get_db),
):
    rows = (
        db.query(EmergencyStatusHistory, User)
        .outerjoin(User, EmergencyStatusHistory.updated_by == User.id)
        .filter(
            EmergencyStatusHistory.building_id == building_id,
            EmergencyStatusHistory.block_id == block_id,
            EmergencyStatusHistory.floor == floor,
            EmergencyStatusHistory.room_number == roomNumber,
        )
        .order_by(EmergencyStatusHistory.created_at.desc())
        .all()
    )

    return {
        "items": [
            {
                "id": history.id,
                "status": history.status,
                "residentCount": history.resident_count,
                "adultCount": history.adult_count,
                "childCount": history.child_count,
                "elderlyCount": history.elderly_count,
                "disabledCount": history.disabled_count,
                "animalCount": history.animal_count,
                "message": history.message,
                "updatedBy": user.full_name if user else None,
                "createdAt": history.created_at,
            }
            for history, user in rows
        ]
    }