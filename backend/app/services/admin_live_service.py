"""Live Ops — agrégation Redis GEO + Postgres."""

from __future__ import annotations

from datetime import UTC, datetime
from decimal import Decimal
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.driver import Driver
from app.models.enums import AccountStatus, KycDocStatus, RideStatus
from app.models.kyc import KycDocument
from app.models.partner import Partner
from app.models.ride import Ride
from app.models.user import User
from app.schemas.admin import LiveDriver, LiveKpis, LiveMapResponse, LiveRide
from app.services.redis_service import geo_nearby

ABIDJAN = (-4.0083, 5.3599)
ACTIVE_RIDE_STATUSES = (
    RideStatus.matching,
    RideStatus.driver_found,
    RideStatus.arrived,
    RideStatus.in_progress,
    RideStatus.created,
)


def _driver_live_status(driver: Driver, ride: Ride | None) -> str:
    if ride and ride.status in (RideStatus.driver_found, RideStatus.arrived, RideStatus.in_progress):
        return "on_ride"
    if driver.is_online:
        return "online"
    return "offline"


async def build_live_map(db: AsyncSession) -> LiveMapResponse:
    lng, lat = ABIDJAN
    geo_hits = await geo_nearby(lng, lat, radius_km=50)

    driver_ids: list[UUID] = []
    for hit in geo_hits:
        try:
            did = UUID(hit["driver_id"])
        except ValueError:
            continue
        driver_ids.append(did)
        # georadius returns lng, lat in withcoord - geo_nearby only returns driver_id and distance
        # reload coords from DB below

    db_online = await db.execute(
        select(Driver).where(Driver.is_online.is_(True))
    )
    for d in db_online.scalars().all():
        if d.id not in driver_ids:
            driver_ids.append(d.id)

    drivers_out: list[LiveDriver] = []
    if driver_ids:
        result = await db.execute(
            select(Driver, User, Partner)
            .join(User, User.id == Driver.id)
            .outerjoin(Partner, Partner.id == Driver.partner_id)
            .where(Driver.id.in_(driver_ids))
        )
        for driver, user, partner in result.all():
            lat_f = float(driver.current_lat) if driver.current_lat is not None else 5.36
            lng_f = float(driver.current_lng) if driver.current_lng is not None else -4.01
            priority = int(float(driver.rating_avg) * 20) + (10 if driver.is_available else 0)
            drivers_out.append(
                LiveDriver(
                    id=str(driver.id),
                    name=user.full_name or user.phone,
                    lat=lat_f,
                    lng=lng_f,
                    status="online",
                    partner=partner.name if partner else None,
                    priority=priority,
                )
            )

    rides_result = await db.execute(
        select(Ride, User)
        .join(User, User.id == Ride.client_id)
        .where(Ride.status.in_(ACTIVE_RIDE_STATUSES))
        .order_by(Ride.created_at.desc())
        .limit(50)
    )
    active_by_driver: dict[UUID, Ride] = {}
    rides_out: list[LiveRide] = []
    for ride, client in rides_result.all():
        if ride.driver_id:
            active_by_driver[ride.driver_id] = ride
        pickup_lat = float(ride.pickup_lat) if ride.pickup_lat is not None else 5.36
        pickup_lng = float(ride.pickup_lng) if ride.pickup_lng is not None else -4.01
        rides_out.append(
            LiveRide(
                id=str(ride.id),
                status=ride.status.value,
                pickup_lat=pickup_lat,
                pickup_lng=pickup_lng,
                client_name=client.full_name or client.phone,
                tier=ride.tier_code,
            )
        )

    for i, d in enumerate(drivers_out):
        try:
            did = UUID(d.id)
        except ValueError:
            continue
        drv = await db.get(Driver, did)
        if not drv:
            continue
        ride = active_by_driver.get(did)
        drivers_out[i] = d.model_copy(update={"status": _driver_live_status(drv, ride)})

    today_start = datetime.now(UTC).replace(hour=0, minute=0, second=0, microsecond=0)
    gmv_result = await db.execute(
        select(func.coalesce(func.sum(Ride.total_price), 0)).where(
            Ride.status == RideStatus.completed,
            Ride.completed_at >= today_start,
        )
    )
    gmv = int(gmv_result.scalar() or 0)

    kpis = LiveKpis(
        drivers_online=sum(1 for d in drivers_out if d.status == "online"),
        active_rides=sum(
            1
            for r in rides_out
            if r.status in ("driver_found", "arrived", "in_progress")
        ),
        pending_matching=sum(1 for r in rides_out if r.status == "matching"),
        gmv_today_fcfa=gmv,
    )

    return LiveMapResponse(kpis=kpis, drivers=drivers_out, rides=rides_out)
