from sqlalchemy.orm import Session

from app.models.alert import Alert


def create_alert(
    db: Session,
    title: str,
    content: str,
    alert_type: str = "Emergency",
    priority: str = "High",
    building_id: int | None = None,
    block_id: int | None = None,
    created_by: int | None = None,
):
    alert = Alert(
        title=title,
        content=content,
        alert_type=alert_type,
        priority=priority,
        building_id=building_id,
        block_id=block_id,
        created_by=created_by,
        is_active=True,
    )

    db.add(alert)
    return alert