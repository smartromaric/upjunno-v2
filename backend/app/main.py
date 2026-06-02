from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.admin.kyc import router as admin_kyc_router
from app.api.admin.live import router as admin_live_router
from app.api.admin.rides import router as admin_rides_router
from app.api.admin.users import router as admin_users_router
from app.api.auth import router as auth_router
from app.api.drivers import router as drivers_router
from app.api.pricing import router as pricing_router
from app.api.rides import router as rides_router
from app.api.storage import router as storage_router
from app.api.ws import router as ws_router
from app.config import settings
from app.database import init_db


@asynccontextmanager
async def lifespan(_: FastAPI):
    await init_db()
    yield


app = FastAPI(
    title="UPJUNOO PRO API",
    version="0.3.0",
    description="Backend FastAPI — remplace Supabase (Auth, API, temps réel, storage via MinIO)",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/v1")
app.include_router(drivers_router, prefix="/api/v1")
app.include_router(pricing_router, prefix="/api/v1")
app.include_router(rides_router, prefix="/api/v1")
app.include_router(storage_router, prefix="/api/v1")
app.include_router(admin_live_router, prefix="/api/v1")
app.include_router(admin_users_router, prefix="/api/v1")
app.include_router(admin_kyc_router, prefix="/api/v1")
app.include_router(admin_rides_router, prefix="/api/v1")
app.include_router(ws_router)


@app.get("/health")
async def health() -> dict:
    return {"status": "ok", "stack": "fastapi+postgres+redis"}
