"""Cycle de vie des courses VTC."""

from __future__ import annotations

import random
import uuid
from datetime import UTC, datetime
from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.driver import Driver
from app.models.enums import PaymentMethod, RideStatus, ServiceType, WalletTxType
from app.models.ride import Ride, RideEvent
from app.models.vehicle import Vehicle
from app.models.wallet import Wallet, WalletTransaction
from app.services.dispatch_service import broadcast_ride_offer
from app.services.pricing_service import estimate_trip
from app.services.redis_service import clear_driver_offer, try_lock_ride
from app.services.ride_realtime import publish_ride_update

PLATFORM_COMMISSION = Decimal("0.15")


def _ride_to_dict(ride: Ride) -> dict:
    return {
        "id": str(ride.id),
        "status": ride.status.value,
        "service_type": ride.service_type.value,
        "tier_code": ride.tier_code,
        "client_id": str(ride.client_id),
        "driver_id": str(ride.driver_id) if ride.driver_id else None,
        "vehicle_id": str(ride.vehicle_id) if ride.vehicle_id else None,
        "pickup_lat": float(ride.pickup_lat) if ride.pickup_lat is not None else None,
        "pickup_lng": float(ride.pickup_lng) if ride.pickup_lng is not None else None,
        "dropoff_lat": float(ride.dropoff_lat) if ride.dropoff_lat is not None else None,
        "dropoff_lng": float(ride.dropoff_lng) if ride.dropoff_lng is not None else None,
        "pickup_address": ride.pickup_address,
        "dropoff_address": ride.dropoff_address,
        "distance_km": float(ride.distance_km) if ride.distance_km is not None else None,
        "duration_min": float(ride.duration_min) if ride.duration_min is not None else None,
        "payment_method": ride.payment_method.value,
        "total_price": int(ride.total_price) if ride.total_price is not None else None,
        "validation_code": ride.validation_code,
        "created_at": ride.created_at.isoformat() if ride.created_at else None,
    }


async def _log_event(db: AsyncSession, ride_id: uuid.UUID, event_type: str, payload: dict | None = None) -> None:
    db.add(RideEvent(ride_id=ride_id, event_type=event_type, payload=payload))


async def create_ride(
    db: AsyncSession,
    *,
    client_id: uuid.UUID,
    pickup_lat: float,
    pickup_lng: float,
    dropoff_lat: float,
    dropoff_lng: float,
    tier_code: str = "eco",
    service_type: ServiceType = ServiceType.vtc,
    payment_method: PaymentMethod = PaymentMethod.especes,
    pickup_address: dict | None = None,
    dropoff_address: dict | None = None,
) -> Ride:
    estimate = await estimate_trip(
        db,
        pickup_lat=pickup_lat,
        pickup_lng=pickup_lng,
        dropoff_lat=dropoff_lat,
        dropoff_lng=dropoff_lng,
        tier_code=tier_code,
        service_type=service_type,
    )

    ride = Ride(
        client_id=client_id,
        service_type=service_type,
        tier_code=tier_code,
        zone_id=uuid.UUID(estimate["zone_id"]) if estimate.get("zone_id") else None,
        status=RideStatus.matching,
        pickup_lat=Decimal(str(pickup_lat)),
        pickup_lng=Decimal(str(pickup_lng)),
        dropoff_lat=Decimal(str(dropoff_lat)),
        dropoff_lng=Decimal(str(dropoff_lng)),
        pickup_address=pickup_address,
        dropoff_address=dropoff_address,
        distance_km=Decimal(str(estimate["distance_km"])),
        duration_min=Decimal(str(estimate["duration_min"])),
        payment_method=payment_method,
        price_base=Decimal(estimate["price_base"]),
        price_distance=Decimal(estimate["price_distance"]),
        price_time=Decimal(estimate["price_time"]),
        surge_multiplier=Decimal(str(estimate["surge_multiplier"])),
        total_price=Decimal(estimate["total_price"]),
        validation_code=f"{random.randint(1000, 9999)}",
    )
    db.add(ride)
    await db.flush()
    await _log_event(db, ride.id, "created", {"estimate": estimate})
    await db.commit()
    await db.refresh(ride)

    notified = await broadcast_ride_offer(
        db,
        ride_id=str(ride.id),
        pickup_lng=pickup_lng,
        pickup_lat=pickup_lat,
        tier_code=tier_code,
        total_price=int(ride.total_price or 0),
    )
    await publish_ride_update(
        str(ride.id),
        {"type": "status", "status": ride.status.value, "notified_drivers": notified},
    )
    return ride


async def get_ride_or_404(db: AsyncSession, ride_id: uuid.UUID) -> Ride:
    ride = await db.get(Ride, ride_id)
    if not ride:
        raise HTTPException(404, "Course introuvable")
    return ride


async def accept_ride(db: AsyncSession, *, ride_id: uuid.UUID, driver_id: uuid.UUID) -> Ride:
    locked = await try_lock_ride(str(ride_id), str(driver_id))
    if not locked:
        raise HTTPException(409, "Course déjà acceptée par un autre chauffeur")

    ride = await get_ride_or_404(db, ride_id)
    if ride.status != RideStatus.matching:
        raise HTTPException(400, f"Course non disponible (statut: {ride.status.value})")

    driver = await db.get(Driver, driver_id)
    if not driver or not driver.is_online or not driver.is_available:
        raise HTTPException(400, "Chauffeur indisponible")

    vehicle = (
        await db.execute(select(Vehicle).where(Vehicle.assigned_driver_id == driver_id))
    ).scalar_one_or_none()

    ride.driver_id = driver_id
    ride.vehicle_id = vehicle.id if vehicle else None
    ride.status = RideStatus.driver_found
    ride.accepted_at = datetime.now(UTC)
    driver.is_available = False

    await _log_event(db, ride.id, "accepted", {"driver_id": str(driver_id)})
    await clear_driver_offer(str(driver_id), str(ride_id))
    await db.commit()
    await db.refresh(ride)

    await publish_ride_update(
        str(ride.id),
        {"type": "status", "status": ride.status.value, "driver_id": str(driver_id)},
    )
    return ride


async def _transition(
    db: AsyncSession,
    ride: Ride,
    *,
    expected: RideStatus,
    new_status: RideStatus,
    event_type: str,
    timestamp_field: str | None = None,
) -> Ride:
    if ride.status != expected:
        raise HTTPException(400, f"Transition invalide: {ride.status.value} → {new_status.value}")
    ride.status = new_status
    if timestamp_field:
        setattr(ride, timestamp_field, datetime.now(UTC))
    await _log_event(db, ride.id, event_type)
    await db.commit()
    await db.refresh(ride)
    await publish_ride_update(str(ride.id), {"type": "status", "status": ride.status.value})
    return ride


async def arrive_ride(db: AsyncSession, ride_id: uuid.UUID, driver_id: uuid.UUID) -> Ride:
    ride = await get_ride_or_404(db, ride_id)
    if ride.driver_id != driver_id:
        raise HTTPException(403, "Ce n'est pas votre course")
    return await _transition(
        db, ride, expected=RideStatus.driver_found, new_status=RideStatus.arrived, event_type="arrived"
    )


async def start_ride(db: AsyncSession, ride_id: uuid.UUID, driver_id: uuid.UUID) -> Ride:
    ride = await get_ride_or_404(db, ride_id)
    if ride.driver_id != driver_id:
        raise HTTPException(403, "Ce n'est pas votre course")
    return await _transition(
        db,
        ride,
        expected=RideStatus.arrived,
        new_status=RideStatus.in_progress,
        event_type="started",
        timestamp_field="started_at",
    )


async def complete_ride(db: AsyncSession, ride_id: uuid.UUID, driver_id: uuid.UUID) -> Ride:
    ride = await get_ride_or_404(db, ride_id)
    if ride.driver_id != driver_id:
        raise HTTPException(403, "Ce n'est pas votre course")
    ride = await _transition(
        db,
        ride,
        expected=RideStatus.in_progress,
        new_status=RideStatus.completed,
        event_type="completed",
        timestamp_field="completed_at",
    )

    driver = await db.get(Driver, driver_id)
    if driver:
        driver.total_rides += 1
        driver.is_available = True

    total = ride.total_price or Decimal("0")
    driver_share = (total * (Decimal("1") - PLATFORM_COMMISSION)).quantize(Decimal("1"))

    wallet = (
        await db.execute(select(Wallet).where(Wallet.user_id == driver_id))
    ).scalar_one_or_none()
    if wallet:
        wallet.balance += driver_share
        db.add(
            WalletTransaction(
                wallet_id=wallet.id,
                amount=driver_share,
                tx_type=WalletTxType.credit,
                reference_type="ride",
                reference_id=ride.id,
                description=f"Course {ride.id} — part chauffeur",
            )
        )

    if ride.payment_method == PaymentMethod.wallet:
        client_wallet = (
            await db.execute(select(Wallet).where(Wallet.user_id == ride.client_id))
        ).scalar_one_or_none()
        if client_wallet:
            if client_wallet.balance < total:
                raise HTTPException(400, "Solde wallet client insuffisant")
            client_wallet.balance -= total
            db.add(
                WalletTransaction(
                    wallet_id=client_wallet.id,
                    amount=total,
                    tx_type=WalletTxType.debit,
                    reference_type="ride",
                    reference_id=ride.id,
                    description=f"Paiement course {ride.id}",
                )
            )

    await db.commit()
    await db.refresh(ride)
    await publish_ride_update(
        str(ride.id),
        {
            "type": "completed",
            "status": ride.status.value,
            "driver_earnings": int(driver_share),
        },
    )
    return ride


async def cancel_ride(
    db: AsyncSession,
    ride_id: uuid.UUID,
    *,
    user_id: uuid.UUID,
    reason: str | None = None,
    as_driver: bool = False,
) -> Ride:
    ride = await get_ride_or_404(db, ride_id)
    if as_driver:
        if ride.driver_id != user_id:
            raise HTTPException(403, "Ce n'est pas votre course")
    elif ride.client_id != user_id:
        raise HTTPException(403, "Ce n'est pas votre course")

    if ride.status in (RideStatus.completed, RideStatus.cancelled):
        raise HTTPException(400, "Course déjà terminée ou annulée")

    ride.status = RideStatus.cancelled
    ride.cancelled_at = datetime.now(UTC)
    ride.cancellation_reason = reason

    if ride.driver_id:
        driver = await db.get(Driver, ride.driver_id)
        if driver:
            driver.is_available = True

    await _log_event(db, ride.id, "cancelled", {"reason": reason})
    await db.commit()
    await db.refresh(ride)
    await publish_ride_update(str(ride.id), {"type": "status", "status": ride.status.value})
    return ride


async def list_ride_history(
    db: AsyncSession,
    *,
    user_id: uuid.UUID,
    as_driver: bool = False,
    limit: int = 20,
) -> list[Ride]:
    q = select(Ride).order_by(Ride.created_at.desc()).limit(limit)
    if as_driver:
        q = q.where(Ride.driver_id == user_id)
    else:
        q = q.where(Ride.client_id == user_id)
    result = await db.execute(q)
    return list(result.scalars().all())


ride_to_dict = _ride_to_dict
