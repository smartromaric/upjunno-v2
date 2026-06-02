from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user, require_roles
from app.database import get_db
from app.models.enums import UserRole
from app.models.user import User
from app.schemas.rides import RideCancelBody, RideCreate, RideOut
from app.services.ride_service import (
    accept_ride,
    arrive_ride,
    cancel_ride,
    complete_ride,
    create_ride,
    get_ride_or_404,
    list_ride_history,
    ride_to_dict,
    start_ride,
)

router = APIRouter(prefix="/rides", tags=["rides"])


def _out(ride) -> RideOut:
    return RideOut(**ride_to_dict(ride))


@router.post("", response_model=RideOut, status_code=201)
async def create_ride_endpoint(
    body: RideCreate,
    user: User = Depends(require_roles(UserRole.client)),
    db: AsyncSession = Depends(get_db),
) -> RideOut:
    ride = await create_ride(
        db,
        client_id=user.id,
        pickup_lat=body.pickup_lat,
        pickup_lng=body.pickup_lng,
        dropoff_lat=body.dropoff_lat,
        dropoff_lng=body.dropoff_lng,
        tier_code=body.tier_code,
        service_type=body.service_type,
        payment_method=body.payment_method,
        pickup_address=body.pickup_address,
        dropoff_address=body.dropoff_address,
    )
    return _out(ride)


@router.get("/history", response_model=list[RideOut])
async def ride_history(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[RideOut]:
    as_driver = user.role == UserRole.driver
    rides = await list_ride_history(db, user_id=user.id, as_driver=as_driver)
    return [_out(r) for r in rides]


@router.get("/{ride_id}", response_model=RideOut)
async def get_ride(
    ride_id: UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> RideOut:
    ride = await get_ride_or_404(db, ride_id)
    if user.role == UserRole.client and ride.client_id != user.id:
        from fastapi import HTTPException

        raise HTTPException(403, "Accès refusé")
    if user.role == UserRole.driver and ride.driver_id and ride.driver_id != user.id:
        from fastapi import HTTPException

        raise HTTPException(403, "Accès refusé")
    return _out(ride)


@router.post("/{ride_id}/cancel", response_model=RideOut)
async def cancel_ride_endpoint(
    ride_id: UUID,
    body: RideCancelBody,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> RideOut:
    ride = await cancel_ride(
        db,
        ride_id,
        user_id=user.id,
        reason=body.reason,
        as_driver=user.role == UserRole.driver,
    )
    return _out(ride)


@router.post("/{ride_id}/accept", response_model=RideOut)
async def accept_ride_endpoint(
    ride_id: UUID,
    user: User = Depends(require_roles(UserRole.driver)),
    db: AsyncSession = Depends(get_db),
) -> RideOut:
    ride = await accept_ride(db, ride_id=ride_id, driver_id=user.id)
    return _out(ride)


@router.post("/{ride_id}/arrive", response_model=RideOut)
async def arrive_ride_endpoint(
    ride_id: UUID,
    user: User = Depends(require_roles(UserRole.driver)),
    db: AsyncSession = Depends(get_db),
) -> RideOut:
    ride = await arrive_ride(db, ride_id, user.id)
    return _out(ride)


@router.post("/{ride_id}/start", response_model=RideOut)
async def start_ride_endpoint(
    ride_id: UUID,
    user: User = Depends(require_roles(UserRole.driver)),
    db: AsyncSession = Depends(get_db),
) -> RideOut:
    ride = await start_ride(db, ride_id, user.id)
    return _out(ride)


@router.post("/{ride_id}/complete", response_model=RideOut)
async def complete_ride_endpoint(
    ride_id: UUID,
    user: User = Depends(require_roles(UserRole.driver)),
    db: AsyncSession = Depends(get_db),
) -> RideOut:
    ride = await complete_ride(db, ride_id, user.id)
    return _out(ride)
