from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import require_roles
from app.database import get_db
from app.models.driver import Driver
from app.models.enums import RideStatus, UserRole
from app.models.ride import Ride
from app.models.user import User
from app.services.ride_realtime import publish_ride_update

router = APIRouter(prefix="/admin/rides", tags=["admin-rides"])


class RideRow(BaseModel):
    id: str
    status: str
    client_name: str
    driver_id: str | None
    tier_code: str
    total_price: int | None
    pickup_lat: float | None
    pickup_lng: float | None


class ReassignBody(BaseModel):
    driver_id: UUID


@router.get("", response_model=list[RideRow])
async def list_rides(
    status: RideStatus | None = None,
    limit: int = 40,
    _: User = Depends(require_roles(UserRole.admin)),
    db: AsyncSession = Depends(get_db),
) -> list[RideRow]:
    q = (
        select(Ride, User)
        .join(User, User.id == Ride.client_id)
        .order_by(Ride.created_at.desc())
        .limit(min(limit, 100))
    )
    if status:
        q = q.where(Ride.status == status)
    result = await db.execute(q)
    rows: list[RideRow] = []
    for ride, client in result.all():
        rows.append(
            RideRow(
                id=str(ride.id),
                status=ride.status.value,
                client_name=client.full_name or client.phone,
                driver_id=str(ride.driver_id) if ride.driver_id else None,
                tier_code=ride.tier_code,
                total_price=int(ride.total_price) if ride.total_price else None,
                pickup_lat=float(ride.pickup_lat) if ride.pickup_lat else None,
                pickup_lng=float(ride.pickup_lng) if ride.pickup_lng else None,
            )
        )
    return rows


@router.post("/{ride_id}/reassign", response_model=RideRow)
async def reassign_ride(
    ride_id: UUID,
    body: ReassignBody,
    _: User = Depends(require_roles(UserRole.admin)),
    db: AsyncSession = Depends(get_db),
) -> RideRow:
    ride = await db.get(Ride, ride_id)
    if not ride:
        raise HTTPException(404, "Course introuvable")
    if ride.status in (RideStatus.completed, RideStatus.cancelled):
        raise HTTPException(400, "Course terminée ou annulée")

    driver = await db.get(Driver, body.driver_id)
    if not driver or not driver.is_online:
        raise HTTPException(400, "Chauffeur indisponible")

    ride.driver_id = body.driver_id
    ride.status = RideStatus.driver_found
    driver.is_available = False
    await db.commit()

    client = await db.get(User, ride.client_id)
    await publish_ride_update(
        str(ride.id),
        {"type": "status", "status": ride.status.value, "driver_id": str(body.driver_id)},
    )

    return RideRow(
        id=str(ride.id),
        status=ride.status.value,
        client_name=client.full_name if client else "—",
        driver_id=str(ride.driver_id),
        tier_code=ride.tier_code,
        total_price=int(ride.total_price) if ride.total_price else None,
        pickup_lat=float(ride.pickup_lat) if ride.pickup_lat else None,
        pickup_lng=float(ride.pickup_lng) if ride.pickup_lng else None,
    )
