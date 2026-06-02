from __future__ import annotations

import json
from decimal import Decimal
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.enums import ServiceType
from app.models.pricing import PricingRule
from app.models.zone import Zone
from app.services.geo_utils import estimate_duration_min, haversine_km
from app.services.redis_service import cache_get_json, cache_set_json

DEFAULT_RULE = {
    "base_fare": "500",
    "per_km": "250",
    "per_min": "50",
    "min_fare": "1000",
}


async def _find_zone(db: AsyncSession, lat: float, lng: float) -> Zone | None:
    result = await db.execute(select(Zone).where(Zone.is_active.is_(True)))
    zones = result.scalars().all()
    if not zones:
        return None
    best: Zone | None = None
    best_dist = float("inf")
    for zone in zones:
        dist = haversine_km(lat, lng, float(zone.center_lat), float(zone.center_lng))
        if dist <= float(zone.radius_km) and dist < best_dist:
            best = zone
            best_dist = dist
    return best or zones[0]


async def get_pricing_rule(
    db: AsyncSession,
    *,
    zone_id: str | None,
    service_type: ServiceType,
    tier_code: str,
) -> dict[str, Decimal]:
    cache_key = f"pricing:{zone_id}:{service_type.value}:{tier_code}"
    cached = await cache_get_json(cache_key)
    if cached:
        return {k: Decimal(v) for k, v in cached.items()}

    rule: PricingRule | None = None
    if zone_id:
        from uuid import UUID

        zid = UUID(zone_id) if isinstance(zone_id, str) else zone_id
        result = await db.execute(
            select(PricingRule).where(
                PricingRule.zone_id == zid,
                PricingRule.service_type == service_type,
                PricingRule.tier_code == tier_code,
                PricingRule.is_active.is_(True),
            )
        )
        rule = result.scalar_one_or_none()

    if not rule:
        result = await db.execute(
            select(PricingRule).where(
                PricingRule.service_type == service_type,
                PricingRule.tier_code == tier_code,
                PricingRule.is_active.is_(True),
            )
        )
        rule = result.scalar_one_or_none()

    if rule:
        data = {
            "base_fare": str(rule.base_fare),
            "per_km": str(rule.per_km),
            "per_min": str(rule.per_min),
            "min_fare": str(rule.min_fare),
        }
    else:
        data = DEFAULT_RULE

    await cache_set_json(cache_key, data, ttl_seconds=120)
    return {k: Decimal(v) for k, v in data.items()}


async def estimate_trip(
    db: AsyncSession,
    *,
    pickup_lat: float,
    pickup_lng: float,
    dropoff_lat: float,
    dropoff_lng: float,
    tier_code: str = "eco",
    service_type: ServiceType = ServiceType.vtc,
    surge_multiplier: Decimal = Decimal("1.0"),
) -> dict[str, Any]:
    zone = await _find_zone(db, pickup_lat, pickup_lng)
    zone_id = str(zone.id) if zone else None
    rules = await get_pricing_rule(
        db, zone_id=zone_id, service_type=service_type, tier_code=tier_code
    )

    distance_km = haversine_km(pickup_lat, pickup_lng, dropoff_lat, dropoff_lng)
    duration_min = Decimal(str(estimate_duration_min(distance_km)))

    price_base = rules["base_fare"]
    price_distance = (rules["per_km"] * Decimal(str(distance_km))).quantize(Decimal("1"))
    price_time = (rules["per_min"] * duration_min).quantize(Decimal("1"))
    subtotal = price_base + price_distance + price_time
    total = max(subtotal, rules["min_fare"]) * surge_multiplier
    total = total.quantize(Decimal("1"))

    return {
        "zone_id": zone_id,
        "zone_name": zone.name if zone else None,
        "distance_km": distance_km,
        "duration_min": float(duration_min),
        "tier_code": tier_code,
        "service_type": service_type.value,
        "price_base": int(price_base),
        "price_distance": int(price_distance),
        "price_time": int(price_time),
        "surge_multiplier": float(surge_multiplier),
        "total_price": int(total),
        "currency": "XOF",
    }
