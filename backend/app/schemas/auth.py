from pydantic import BaseModel, EmailStr


class RegisterRequest(BaseModel):
    fullName: str
    email: EmailStr
    phone: str
    password: str


class LoginRequest(BaseModel):
    emailOrPhone: str
    password: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class UserResponse(BaseModel):
    id: int
    fullName: str
    email: str
    role: str

class RegisterResponse(BaseModel):
    message: str
    user: UserResponse