# app/api/v1/endpoints/notifications.py

from pydantic import BaseModel
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.notification_token import NotificationToken
from app.models.user import User
from app.services.fcm_service import send_push_to_all

router = APIRouter()


class NotificationTokenCreate(BaseModel):
    token: str
    platform: str = "web"


@router.post("/notification-tokens")
def save_notification_token(
    payload: NotificationTokenCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing = (
        db.query(NotificationToken)
        .filter(NotificationToken.token == payload.token)
        .first()
    )

    if existing:
        existing.user_id = current_user.id
        existing.platform = payload.platform
    else:
        db.add(
            NotificationToken(
                user_id=current_user.id,
                token=payload.token,
                platform=payload.platform,
            )
        )

    db.commit()

    return {
        "message": "Notification token saved",
    }


@router.post("/notifications/test")
def test_notification(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return send_push_to_all(
        db=db,
        title="Test notification",
        body="FCM is working.",
        url="/alerts",
    )