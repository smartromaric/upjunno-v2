import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import DateTime, Enum, ForeignKey, Numeric, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.enums import PaymentMethod, RideStatus, ServiceType


class Ride(Base):
    __tablename__ = "rides"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    service_type: Mapped[ServiceType] = mapped_column(Enum(ServiceType), default=ServiceType.vtc)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), index=True)
    driver_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("drivers.id"), nullable=True, index=True
    )
    vehicle_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("vehicles.id"), nullable=True
    )
    zone_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("zones.id"), nullable=True, index=True
    )
    tier_code: Mapped[str] = mapped_column(String(32), default="eco")
    status: Mapped[RideStatus] = mapped_column(Enum(RideStatus), default=RideStatus.created, index=True)
    pickup_lat: Mapped[Decimal | None] = mapped_column(Numeric(10, 7), nullable=True)
    pickup_lng: Mapped[Decimal | None] = mapped_column(Numeric(10, 7), nullable=True)
    pickup_address: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    dropoff_lat: Mapped[Decimal | None] = mapped_column(Numeric(10, 7), nullable=True)
    dropoff_lng: Mapped[Decimal | None] = mapped_column(Numeric(10, 7), nullable=True)
    dropoff_address: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    distance_km: Mapped[Decimal | None] = mapped_column(Numeric(8, 2), nullable=True)
    duration_min: Mapped[Decimal | None] = mapped_column(Numeric(8, 2), nullable=True)
    payment_method: Mapped[PaymentMethod] = mapped_column(
        Enum(PaymentMethod), default=PaymentMethod.especes
    )
    price_base: Mapped[Decimal | None] = mapped_column(Numeric(12, 0), nullable=True)
    price_distance: Mapped[Decimal | None] = mapped_column(Numeric(12, 0), nullable=True)
    price_time: Mapped[Decimal | None] = mapped_column(Numeric(12, 0), nullable=True)
    surge_multiplier: Mapped[Decimal] = mapped_column(Numeric(4, 2), default=Decimal("1.0"))
    total_price: Mapped[Decimal | None] = mapped_column(Numeric(12, 0), nullable=True)
    validation_code: Mapped[str | None] = mapped_column(String(8), nullable=True)
    cancellation_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    scheduled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    accepted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    zone = relationship("Zone", back_populates="rides")
    events = relationship("RideEvent", back_populates="ride", cascade="all, delete-orphan")


class RideEvent(Base):
    __tablename__ = "ride_events"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    ride_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("rides.id"), index=True)
    event_type: Mapped[str] = mapped_column(String(64))
    payload: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    ride = relationship("Ride", back_populates="events")
