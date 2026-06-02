from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.pricing import EstimateRequest, EstimateResponse
from app.services.pricing_service import estimate_trip

router = APIRouter(prefix="/pricing", tags=["pricing"])


@router.get("/estimate", response_model=EstimateResponse)
async def pricing_estimate(
    pickup_lat: float,
    pickup_lng: float,
    dropoff_lat: float,
    dropoff_lng: float,
    tier_code: str = "eco",
    service_type: str = "vtc",
    db: AsyncSession = Depends(get_db),
) -> EstimateResponse:
    from app.models.enums import ServiceType

    try:
        st = ServiceType(service_type)
    except ValueError:
        st = ServiceType.vtc
    data = await estimate_trip(
        db,
        pickup_lat=pickup_lat,
        pickup_lng=pickup_lng,
        dropoff_lat=dropoff_lat,
        dropoff_lng=dropoff_lng,
        tier_code=tier_code,
        service_type=st,
    )
    return EstimateResponse(**data)


@router.post("/estimate", response_model=EstimateResponse)
async def pricing_estimate_post(
    body: EstimateRequest,
    db: AsyncSession = Depends(get_db),
) -> EstimateResponse:
    data = await estimate_trip(
        db,
        pickup_lat=body.pickup_lat,
        pickup_lng=body.pickup_lng,
        dropoff_lat=body.dropoff_lat,
        dropoff_lng=body.dropoff_lng,
        tier_code=body.tier_code,
        service_type=body.service_type,
    )
    return EstimateResponse(**data)
