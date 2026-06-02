"""Dispatch chauffeurs via Redis GEO."""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.driver import Driver
from app.models.enums import DriverStatus
from app.models.pricing import ServiceTier
from app.models.vehicle import Vehicle
from app.services.redis_service import add_driver_offer, geo_nearby

DISPATCH_RADIUS_KM = 8.0
MAX_CANDIDATES = 8

VEHICLE_TIER_RANK = {
    "eco": 1,
    "berline": 2,
    "suv": 3,
    "premium": 4,
    "van": 3,
}


async def _required_tier_rank(db: AsyncSession, tier_code: str) -> int:
    result = await db.execute(select(ServiceTier).where(ServiceTier.code == tier_code))
    tier = result.scalar_one_or_none()
    return tier.rank if tier else 1


async def _driver_max_tier_rank(db: AsyncSession, driver_id: uuid.UUID) -> int:
    result = await db.execute(
        select(Vehicle).where(Vehicle.assigned_driver_id == driver_id)
    )
    vehicle = result.scalar_one_or_none()
    if not vehicle:
        return 1
    return VEHICLE_TIER_RANK.get(vehicle.category.value, 1)


async def find_dispatch_candidates(
    db: AsyncSession,
    *,
    pickup_lng: float,
    pickup_lat: float,
    tier_code: str,
    radius_km: float = DISPATCH_RADIUS_KM,
) -> list[dict]:
    required_rank = await _required_tier_rank(db, tier_code)
    nearby = await geo_nearby(pickup_lng, pickup_lat, radius_km=radius_km)
    if not nearby:
        return []

    candidates: list[dict] = []
    for item in nearby:
        driver_id = uuid.UUID(item["driver_id"])
        driver = await db.get(Driver, driver_id)
        if not driver:
            continue
        if driver.status != DriverStatus.active or not driver.is_online or not driver.is_available:
            continue
        max_rank = await _driver_max_tier_rank(db, driver_id)
        if max_rank < required_rank:
            continue
        rating = float(driver.rating_avg)
        score = item["distance_km"] - (rating * 0.05)
        candidates.append(
            {
                "driver_id": str(driver_id),
                "distance_km": item["distance_km"],
                "rating_avg": rating,
                "score": round(score, 3),
            }
        )

    candidates.sort(key=lambda c: c["score"])
    return candidates[:MAX_CANDIDATES]


async def broadcast_ride_offer(
    db: AsyncSession,
    *,
    ride_id: str,
    pickup_lng: float,
    pickup_lat: float,
    tier_code: str,
    total_price: int,
    ttl_seconds: int = 20,
) -> list[str]:
    candidates = await find_dispatch_candidates(
        db,
        pickup_lng=pickup_lng,
        pickup_lat=pickup_lat,
        tier_code=tier_code,
    )
    notified: list[str] = []
    for cand in candidates:
        await add_driver_offer(
            cand["driver_id"],
            ride_id,
            {
                "ride_id": ride_id,
                "distance_km": cand["distance_km"],
                "total_price": total_price,
                "pickup_lat": pickup_lat,
                "pickup_lng": pickup_lng,
                "tier_code": tier_code,
            },
            ttl_seconds=ttl_seconds,
        )
        notified.append(cand["driver_id"])
    return notified
