from fastapi import APIRouter, Depends
from app.core.dependencies import get_current_user 
from app.models.user import User
from sqlalchemy.orm import Session
from app.core.database import get_db
from fastapi import HTTPException
from app.schemas.user import PublicUserResponse

router = APIRouter()

@router.get("/user/{user_id}", response_model=PublicUserResponse)
def get_user_by_id(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return PublicUserResponse(
        id=user.id,
        fullName=user.full_name,
        role=user.role,
        isVerified=user.is_verified
    )
    
