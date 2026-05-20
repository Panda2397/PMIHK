from fastapi import APIRouter
from app.api.v1.endpoints import me
from app.api.v1.endpoints import auth
from app.api.v1.endpoints import buildings
from app.api.v1.endpoints import blocks



api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(
    buildings.router,
    prefix="/buildings",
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
