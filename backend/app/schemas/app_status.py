from pydantic import BaseModel

class AppStatusUpdate(BaseModel):
    mode: str
    message: str | None = None