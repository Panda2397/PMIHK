from fastapi import APIRouter
from app.api.v1.endpoints import alerts
from app.api.v1.endpoints import app_status
from app.api.v1.endpoints import shelter
from app.api.v1.endpoints import issues
from app.api.v1.endpoints import me
from app.api.v1.endpoints import auth
from app.api.v1.endpoints import buildings
from app.api.v1.endpoints import blocks
from app.api.v1.endpoints import buildingIssues
from app.api.v1.endpoints import emergency
from app.api.v1.endpoints import emergency_status_history
from app.api.v1.endpoints import health
from app.api.v1.endpoints import notifications



api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(
    buildings.router,
    tags=["Buildings"],
)

api_router.include_router(
    blocks.router,
    tags=["Blocks"],
)

api_router.include_router(
    me.router,
    tags=["Me"],
)

api_router.include_router(
    issues.router,
    tags=["Issues"],
)

api_router.include_router(
    buildingIssues.router,
    tags=["Building Issues"],
)

api_router.include_router(
    shelter.router,
    tags=["Shelters"],
)

api_router.include_router(
    app_status.router,
    tags=["App Status"],
)

api_router.include_router(
    emergency.router,
    tags=["Emergency"],
)

api_router.include_router(
    emergency_status_history.router,
    tags=["Emergency Status History"],
)   

api_router.include_router(
    alerts.router,
    tags=["Alerts"],
)

api_router.include_router(
    health.router,
    tags=["Health"],
)

api_router.include_router(notifications.router, prefix="", tags=["notifications"])
