from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.emergency_incident import EmergencyIncident

router = APIRouter()

@router.patch("/emergency/incidents/{incident_id}/status")
def update_emergency_incident_status(
    incident_id: int,
    payload: dict,
    db: Session = Depends(get_db),
):
    incident = (
        db.query(EmergencyIncident)
        .filter(EmergencyIncident.id == incident_id)
        .first()
    )

    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    status = payload.get("status")

    if status not in {"active", "resolved"}:
        raise HTTPException(status_code=400, detail="Invalid status")

    incident.status = status
    db.commit()

    return {"message": "Incident updated", "status": incident.status}