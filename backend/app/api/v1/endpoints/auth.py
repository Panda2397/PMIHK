from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.core.jwt import create_access_token
from app.core.database import get_db
from app.core.security import hash_password, verify_password
from app.models.user import User
from app.schemas.auth import RegisterRequest, LoginRequest, AuthResponse, UserResponse, RegisterResponse

router = APIRouter()


@router.post("/register", response_model=RegisterResponse)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    if not payload.phone.isdigit():
        raise HTTPException(
            status_code=400,
            detail="Phone number must contain only digits"
        )

    if len(payload.password.encode("utf-8")) > 72:
        raise HTTPException(
            status_code=400,
            detail="Password too long. Maximum supported length is 72 bytes."
        )
    
    existing_user = db.query(User).filter(
        or_(User.email == payload.email, User.phone == payload.phone)
    ).first()

    if existing_user:
        raise HTTPException(status_code=400, detail="Email or phone already exists")
    
    new_user = User(
        full_name=payload.fullName,
        email=payload.email,
        phone=payload.phone,
        hashed_password=hash_password(payload.password),
        is_verified=False,
        role="user",
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "Register successful",
        "user": {
            "id": new_user.id,
            "fullName": new_user.full_name,
            "email": new_user.email,
            "role": new_user.role,
        },
    }


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    if not payload.emailOrPhone or not payload.password:
        raise HTTPException(status_code=400, detail="Missing credentials")
    
    user = db.query(User).filter(
        or_(
            User.email == payload.emailOrPhone,
            User.phone == payload.emailOrPhone
        )
    ).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Invalid password")


    

    token = create_access_token({
        "sub": str(user.id),
        "email": user.email,
        "role": user.role
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "role": user.role,
            "fullName": user.full_name,
            "email": user.email,
        },
    }