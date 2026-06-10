from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.app_status import AppStatus
from app.models.user import User
from app.schemas.app_status import AppStatusUpdate
from app.core.dependencies import get_current_user
from fastapi import HTTPException
from app.services.alert_service import create_alert
from app.services.fcm_service import send_push_to_all

router = APIRouter()


@router.get("/app-status")
def get_app_status(db: Session = Depends(get_db)):
    status = db.query(AppStatus).filter(AppStatus.id == 1).first()

    if not status:
        status = AppStatus(id=1, mode="normal")
        db.add(status)
        db.commit()
        db.refresh(status)

    return {
        "mode": status.mode,
        "message": status.message,
        "emergency_version": status.emergency_version,
        "updatedAt": status.updated_at,
    }

@router.put("/app-status")
def update_app_status(
    payload: AppStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if payload.mode not in {"normal", "emergency"}:
        raise HTTPException(status_code=400, detail="Invalid mode")


    status = db.query(AppStatus).filter(AppStatus.id == 1).first()

    if not status:
        status = AppStatus(id=1)
        db.add(status)

    old_mode = status.mode
    status.mode = payload.mode
    status.message = payload.message


    if old_mode != "emergency" and payload.mode == "emergency":
        create_alert(
            db=db,
            title="Emergency Mode Activated",
            content=payload.message or "Emergency mode has been activated.",
            alert_type="Emergency",
            priority="Critical",
            created_by=current_user.id,
        )

        send_push_to_all(
            db=db,
            title="Emergency mode has been activated.",
            body=payload.message[:120],
            url="/alerts",
        )

        if status.emergency_version == None: status.emergency_version = 0
        status.emergency_version += 1
    status.mode = payload.mode
    status.message = payload.message

    db.commit()
    db.refresh(status)

    return {
        "mode": status.mode,
        "message": status.message,
        "emergency_version": status.emergency_version,
        "updatedAt": status.updated_at,
    }