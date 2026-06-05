from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.api import api_router
from app.core.database import Base, engine
from fastapi.staticfiles import StaticFiles



app = FastAPI(title="Fire Safety App API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://192.168.0.225:3000",
        "http://192.168.3.34:3000",
        "http://10.14.193.122:3000",
        "https://pmihk.onrender.com",
        "https://pmihk-kzgzjwr0d-panda2397s-projects.vercel.app",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
@app.get("/")
def root():
    return {"message": "API is running"}