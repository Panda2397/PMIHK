# app/services/fcm_service.py

import os

import firebase_admin
from firebase_admin import credentials, messaging
from sqlalchemy.orm import Session

from app.models.notification_token import NotificationToken

_firebase_initialized = False


def init_firebase():
    global _firebase_initialized

    if _firebase_initialized:
        return

    private_key = os.getenv("FIREBASE_PRIVATE_KEY")

    if private_key:
        private_key = private_key.replace("\\n", "\n")

    cred = credentials.Certificate(
        {
            "type": "service_account",
            "project_id": os.getenv("FIREBASE_PROJECT_ID"),
            "private_key": private_key,
            "client_email": os.getenv("FIREBASE_CLIENT_EMAIL"),
            "token_uri": "https://oauth2.googleapis.com/token",
        }
    )

    firebase_admin.initialize_app(cred)
    _firebase_initialized = True


def send_push_to_all(
    db: Session,
    title: str,
    body: str,
    url: str = "/alerts",
):
    init_firebase()

    tokens = [row.token for row in db.query(NotificationToken).all()]

    if not tokens:
        return {
            "sent": 0,
            "failed": 0,
            "message": "No notification tokens",
        }

    sent = 0
    failed = 0

    for token in tokens:
        try:
            message = messaging.Message(
                notification=messaging.Notification(
                    title=title,
                    body=body,
                ),
                data={
                    "url": url,
                },
                token=token,
            )

            messaging.send(message)
            sent += 1
        except Exception as error:
            print("FCM send failed:", error)
            failed += 1

    return {
        "sent": sent,
        "failed": failed,
    }