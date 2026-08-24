from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models
from .database import engine
from .routers import auth_router, applications

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="JobTrail API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(applications.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "jobtrail-api"}
