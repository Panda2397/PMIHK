from pydantic import BaseModel

class PublicUserResponse(BaseModel):
    id: int
    fullName: str
    role: str
    isVerified: bool