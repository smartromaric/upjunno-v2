from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import require_roles
from app.database import get_db
from app.models.driver import Driver
from app.models.enums import DriverStatus, UserRole
from app.models.user import User
from app.models.wallet import Wallet
from app.schemas.rides import DriverOfferOut
from app.services.redis_service import geo_add_driver, geo_remove_driver, list_driver_offers

router = APIRouter(prefix="/drivers", tags=["drivers"])


class DriverStatusBody(BaseModel):
    is_online: bool | None = None
    is_available: bool | None = None


class DriverLocationBody(BaseModel):
    lat: float = Field(..., ge=-90, le=90)
    lng: float = Field(..., ge=-180, le=180)


class WalletOut(BaseModel):
    balance: int
    currency: str = "XOF"


class DriverOut(BaseModel):
    id: str
    status: DriverStatus
    is_online: bool
    is_available: bool
    partner_id: str | None
    rating_avg: float
    total_rides: int
    current_lat: float | None = None
    current_lng: float | None = None

    model_config = {"from_attributes": True}


def _to_out(d: Driver) -> DriverOut:
    return DriverOut(
        id=str(d.id),
        status=d.status,
        is_online=d.is_online,
        is_available=d.is_available,
        partner_id=str(d.partner_id) if d.partner_id else None,
        rating_avg=float(d.rating_avg),
        total_rides=d.total_rides,
        current_lat=float(d.current_lat) if d.current_lat is not None else None,
        current_lng=float(d.current_lng) if d.current_lng is not None else None,
    )


@router.get("/me", response_model=DriverOut)
async def driver_me(
    user: User = Depends(require_roles(UserRole.driver)),
    db: AsyncSession = Depends(get_db),
) -> DriverOut:
    driver = await db.get(Driver, user.id)
    if not driver:
        raise HTTPException(404, "Profil chauffeur introuvable")
    return _to_out(driver)


@router.patch("/me/status", response_model=DriverOut)
async def update_driver_status(
    body: DriverStatusBody,
    user: User = Depends(require_roles(UserRole.driver)),
    db: AsyncSession = Depends(get_db),
) -> DriverOut:
    driver = await db.get(Driver, user.id)
    if not driver:
        raise HTTPException(404, "Profil chauffeur introuvable")
    if body.is_online is not None:
        driver.is_online = body.is_online
        if not body.is_online:
            driver.is_available = False
    if body.is_available is not None:
        driver.is_available = body.is_available and driver.is_online
    await db.commit()
    await db.refresh(driver)
    if driver.is_online and driver.current_lat is not None and driver.current_lng is not None:
        await geo_add_driver(str(driver.id), float(driver.current_lng), float(driver.current_lat))
    elif not driver.is_online:
        await geo_remove_driver(str(driver.id))
    return _to_out(driver)


@router.post("/me/location", response_model=DriverOut)
async def update_driver_location(
    body: DriverLocationBody,
    user: User = Depends(require_roles(UserRole.driver)),
    db: AsyncSession = Depends(get_db),
) -> DriverOut:
    driver = await db.get(Driver, user.id)
    if not driver:
        raise HTTPException(404, "Profil chauffeur introuvable")
    driver.current_lat = Decimal(str(body.lat))
    driver.current_lng = Decimal(str(body.lng))
    await db.commit()
    await db.refresh(driver)
    if driver.is_online:
        await geo_add_driver(str(driver.id), body.lng, body.lat)
    return _to_out(driver)


@router.get("/me/wallet", response_model=WalletOut)
async def driver_wallet(
    user: User = Depends(require_roles(UserRole.driver)),
    db: AsyncSession = Depends(get_db),
) -> WalletOut:
    result = await db.execute(select(Wallet).where(Wallet.user_id == user.id))
    wallet = result.scalar_one_or_none()
    if not wallet:
        return WalletOut(balance=0)
    return WalletOut(balance=int(wallet.balance), currency=wallet.currency)


@router.get("/me/offers", response_model=list[DriverOfferOut])
async def driver_pending_offers(
    user: User = Depends(require_roles(UserRole.driver)),
) -> list[DriverOfferOut]:
    offers = await list_driver_offers(str(user.id))
    return [DriverOfferOut(**o) for o in offers]
