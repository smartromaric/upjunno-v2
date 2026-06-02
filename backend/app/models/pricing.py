import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, Integer, Numeric, String, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.enums import ServiceType


class ServiceTier(Base):
    __tablename__ = "service_tiers"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    code: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    label: Mapped[str] = mapped_column(String(80))
    rank: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class PricingRule(Base):
    __tablename__ = "pricing_rules"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    zone_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("zones.id"), index=True)
    service_type: Mapped[ServiceType] = mapped_column(Enum(ServiceType), default=ServiceType.vtc)
    tier_code: Mapped[str] = mapped_column(String(32), default="eco")
    base_fare: Mapped[Decimal] = mapped_column(Numeric(12, 0), default=Decimal("500"))
    per_km: Mapped[Decimal] = mapped_column(Numeric(12, 0), default=Decimal("250"))
    per_min: Mapped[Decimal] = mapped_column(Numeric(12, 0), default=Decimal("50"))
    min_fare: Mapped[Decimal] = mapped_column(Numeric(12, 0), default=Decimal("1000"))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    zone = relationship("Zone", back_populates="pricing_rules")
