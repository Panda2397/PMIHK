from fastapi import APIRouter


router = APIRouter();
@router.get("/health")
def health():
    return {"status": "ok"}

@router.head("/health")
def health_head():
    return