from pydantic import BaseModel, Field

from app.models.enums import PaymentMethod, ServiceType


class RideCreate(BaseModel):
    pickup_lat: float = Field(..., ge=-90, le=90)
    pickup_lng: float = Field(..., ge=-180, le=180)
    dropoff_lat: float = Field(..., ge=-90, le=90)
    dropoff_lng: float = Field(..., ge=-180, le=180)
    tier_code: str = "eco"
    service_type: ServiceType = ServiceType.vtc
    payment_method: PaymentMethod = PaymentMethod.especes
    pickup_address: dict | None = None
    dropoff_address: dict | None = None


class RideOut(BaseModel):
    id: str
    status: str
    service_type: str
    tier_code: str
    client_id: str
    driver_id: str | None
    vehicle_id: str | None
    pickup_lat: float | None
    pickup_lng: float | None
    dropoff_lat: float | None
    dropoff_lng: float | None
    pickup_address: dict | None
    dropoff_address: dict | None
    distance_km: float | None
    duration_min: float | None
    payment_method: str
    total_price: int | None
    validation_code: str | None
    created_at: str | None


class RideCancelBody(BaseModel):
    reason: str | None = None


class DriverOfferOut(BaseModel):
    ride_id: str
    distance_km: float | None = None
    total_price: int | None = None
    pickup_lat: float | None = None
    pickup_lng: float | None = None
    tier_code: str | None = None
