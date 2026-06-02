import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Numeric, String, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Zone(Base):
    __tablename__ = "zones"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(120))
    city: Mapped[str] = mapped_column(String(80), default="Abidjan")
    center_lat: Mapped[float] = mapped_column(Numeric(10, 7))
    center_lng: Mapped[float] = mapped_column(Numeric(10, 7))
    radius_km: Mapped[float] = mapped_column(Numeric(6, 2), default=25.0)
    geojson: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    service_types: Mapped[list] = mapped_column(JSONB, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    pricing_rules = relationship("PricingRule", back_populates="zone")
    rides = relationship("Ride", back_populates="zone")
