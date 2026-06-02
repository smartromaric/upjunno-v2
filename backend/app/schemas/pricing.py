from pydantic import BaseModel, Field

from app.models.enums import ServiceType


class EstimateRequest(BaseModel):
    pickup_lat: float = Field(..., ge=-90, le=90)
    pickup_lng: float = Field(..., ge=-180, le=180)
    dropoff_lat: float = Field(..., ge=-90, le=90)
    dropoff_lng: float = Field(..., ge=-180, le=180)
    tier_code: str = "eco"
    service_type: ServiceType = ServiceType.vtc


class EstimateResponse(BaseModel):
    zone_id: str | None
    zone_name: str | None
    distance_km: float
    duration_min: float
    tier_code: str
    service_type: str
    price_base: int
    price_distance: int
    price_time: int
    surge_multiplier: float
    total_price: int
    currency: str = "XOF"
