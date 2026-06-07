# app/api/v1/endpoints/alerts.py

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.alert import Alert
from app.models.user import User
from app.schemas.alert import AlertCreate, AlertStatusUpdate
from app.services.fcm_service import send_push_to_all

router = APIRouter()


@router.get("/alerts")
def get_alerts(
    alert_type: str | None = None,
    active_only: bool = True,
    db: Session = Depends(get_db),
):
    query = db.query(Alert)

    if active_only:
        query = query.filter(Alert.is_active == True)

    if alert_type and alert_type != "all":
        query = query.filter(Alert.alert_type == alert_type)

    alerts = query.order_by(Alert.created_at.desc()).all()

    return {
        "items": [
            {
                "id": alert.id,
                "title": alert.title,
                "content": alert.content,
                "alertType": alert.alert_type,
                "priority": alert.priority,
                "buildingId": alert.building_id,
                "blockId": alert.block_id,
                "isActive": alert.is_active,
                "createdAt": alert.created_at,
            }
            for alert in alerts
        ]
    }


@router.post("/alerts")
def create_alert(
    payload: AlertCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    allowed_types = {"Emergency", "Shelter", "Medical", "Community"}
    allowed_priorities = {"Low", "Medium", "High", "Critical"}

    if payload.alertType not in allowed_types:
        raise HTTPException(status_code=400, detail="Invalid alert type")

    if payload.priority not in allowed_priorities:
        raise HTTPException(status_code=400, detail="Invalid priority")

    alert = Alert(
        title=payload.title.strip(),
        content=payload.content.strip(),
        alert_type=payload.alertType,
        priority=payload.priority,
        building_id=payload.buildingId,
        block_id=payload.blockId,
        created_by=current_user.id,
        is_active=True,
    )

    db.add(alert)
    db.commit()
    db.refresh(alert)

    if (payload.alertType == "Emergency"):
        send_push_to_all(
            db=db,
            title=payload.title,
            body=payload.content[:120],
            url="/alerts",
        )

    return {
        "message": "Alert created",
        "alert": {
            "id": alert.id,
            "title": alert.title,
            "content": alert.content,
            "alertType": alert.alert_type,
            "priority": alert.priority,
            "buildingId": alert.building_id,
            "blockId": alert.block_id,
            "isActive": alert.is_active,
            "createdAt": alert.created_at,
        },
    }


@router.patch("/alerts/{alert_id}/status")
def update_alert_status(
    alert_id: int,
    payload: AlertStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()

    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    alert.is_active = payload.isActive

    db.commit()
    db.refresh(alert)

    return {
        "message": "Alert updated",
        "alert": {
            "id": alert.id,
            "isActive": alert.is_active,
        },
    }