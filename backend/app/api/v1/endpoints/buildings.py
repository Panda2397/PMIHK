from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.models.building import Building

router = APIRouter()


@router.get("/map")
def get_buildings_map(db: Session = Depends(get_db)):
    buildings = (
        db.query(Building)
        .options(selectinload(Building.blocks))
        .all()
    )

    return {
        "items": [
            {
                "id": b.id,
                "type": "estate",
                "name": b.name_en,
                "district": b.district_en,
                "region": b.region_en,
                "position": [float(b.latitude), float(b.longitude)],
                "estateType": b.estate_type_en,
                "yearOfIntake": b.year_of_intake,
                "numberOfBlocks": b.number_of_blocks,
                "riskLevel": b.risk_level,
                "blocks": [
                    {
                        "id": block.id,
                        "name": block.name_en,
                    }
                    for block in b.blocks
                ],
            }
            for b in buildings
        ]
    }