"""Endpoints admin — Live Ops Center."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import require_roles
from app.database import get_db
from app.models.enums import UserRole
from app.models.user import User
from app.schemas.admin import LiveKpis, LiveMapResponse
from app.services.admin_live_service import build_live_map

router = APIRouter(prefix="/admin/live", tags=["admin-live"])


@router.get("/map", response_model=LiveMapResponse)
async def live_map(
    _: User = Depends(require_roles(UserRole.admin)),
    db: AsyncSession = Depends(get_db),
) -> LiveMapResponse:
    return await build_live_map(db)


@router.get("/kpis", response_model=LiveKpis)
async def live_kpis(
    _: User = Depends(require_roles(UserRole.admin)),
    db: AsyncSession = Depends(get_db),
) -> LiveKpis:
    return (await build_live_map(db)).kpis
