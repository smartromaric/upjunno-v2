"""Données de démo Abidjan — zone, tarifs, partenaire, 10 chauffeurs."""

import asyncio
from decimal import Decimal

from sqlalchemy import select

from app.database import SessionLocal, init_db
from app.models.driver import Driver
from app.models.enums import (
    DriverStatus,
    PartnerStatus,
    PartnerType,
    ServiceType,
    UserRole,
    VehicleCategory,
    VehicleStatus,
)
from app.models.partner import Partner
from app.models.pricing import PricingRule, ServiceTier
from app.models.user import User
from app.models.vehicle import Vehicle
from app.models.wallet import Wallet
from app.models.zone import Zone
from app.services.redis_service import geo_add_driver

ABIDJAN_CENTER = (5.3599, -4.0083)


async def main() -> None:
    await init_db()
    async with SessionLocal() as db:
        zone = (
            await db.execute(select(Zone).where(Zone.name == "Abidjan — Grand Abidjan"))
        ).scalar_one_or_none()
        if not zone:
            zone = Zone(
                name="Abidjan — Grand Abidjan",
                city="Abidjan",
                center_lat=ABIDJAN_CENTER[0],
                center_lng=ABIDJAN_CENTER[1],
                radius_km=25.0,
                service_types=["vtc", "taxi", "livraison"],
                geojson={
                    "type": "Polygon",
                    "coordinates": [
                        [
                            [-4.15, 5.25],
                            [-3.85, 5.25],
                            [-3.85, 5.45],
                            [-4.15, 5.45],
                            [-4.15, 5.25],
                        ]
                    ],
                },
            )
            db.add(zone)
            await db.flush()

        tiers = [
            ("eco", "Éco", 1),
            ("confort", "Confort", 2),
            ("comfort_plus", "Confort+", 3),
            ("business", "Business", 4),
        ]
        for code, label, rank in tiers:
            exists = (
                await db.execute(select(ServiceTier).where(ServiceTier.code == code))
            ).scalar_one_or_none()
            if not exists:
                db.add(ServiceTier(code=code, label=label, rank=rank))

        for tier_code, base, per_km in [("eco", 500, 250), ("confort", 750, 300), ("business", 1200, 400)]:
            exists = (
                await db.execute(
                    select(PricingRule).where(
                        PricingRule.zone_id == zone.id,
                        PricingRule.tier_code == tier_code,
                    )
                )
            ).scalar_one_or_none()
            if not exists:
                db.add(
                    PricingRule(
                        zone_id=zone.id,
                        service_type=ServiceType.vtc,
                        tier_code=tier_code,
                        base_fare=Decimal(base),
                        per_km=Decimal(per_km),
                        per_min=Decimal("50"),
                        min_fare=Decimal("1000"),
                    )
                )

        partner_owner_phone = "+2250700000100"
        owner = (
            await db.execute(select(User).where(User.phone == partner_owner_phone))
        ).scalar_one_or_none()
        if not owner:
            owner = User(
                phone=partner_owner_phone,
                full_name="Gérant Flotte Demo",
                role=UserRole.partner,
                is_verified=True,
            )
            db.add(owner)
            await db.flush()

        partner = (
            await db.execute(select(Partner).where(Partner.name == "Flotte Demo Abidjan"))
        ).scalar_one_or_none()
        if not partner:
            partner = Partner(
                owner_id=owner.id,
                name="Flotte Demo Abidjan",
                partner_type=PartnerType.entreprise,
                status=PartnerStatus.active,
                phone=partner_owner_phone,
                email="flotte.demo@upjunoo.local",
            )
            db.add(partner)
            await db.flush()

        for i in range(1, 11):
            phone = f"+2250700000{i:03d}"
            user = (await db.execute(select(User).where(User.phone == phone))).scalar_one_or_none()
            if not user:
                user = User(
                    phone=phone,
                    full_name=f"Chauffeur Demo {i}",
                    role=UserRole.driver,
                    is_verified=True,
                )
                db.add(user)
                await db.flush()
                db.add(
                    Driver(
                        id=user.id,
                        status=DriverStatus.active,
                        partner_id=partner.id,
                        is_online=i <= 5,
                        is_available=i <= 5,
                        current_lat=Decimal(str(5.35 + i * 0.002)),
                        current_lng=Decimal(str(-4.01 - i * 0.002)),
                        total_rides=i * 12,
                    )
                )
                db.add(Wallet(user_id=user.id))
                db.add(
                    Vehicle(
                        partner_id=partner.id,
                        assigned_driver_id=user.id,
                        plate=f"AB-{100 + i}-CI",
                        brand="Toyota",
                        model="Yaris",
                        year=2020,
                        color="Blanc",
                        category=VehicleCategory.eco,
                        status=VehicleStatus.disponible,
                    )
                )

        await db.commit()

        for i in range(1, 11):
            phone = f"+2250700000{i:03d}"
            user = (await db.execute(select(User).where(User.phone == phone))).scalar_one_or_none()
            if not user:
                continue
            drv = await db.get(Driver, user.id)
            if drv and drv.is_online and drv.current_lat and drv.current_lng:
                await geo_add_driver(str(user.id), float(drv.current_lng), float(drv.current_lat))
        partner = (
            await db.execute(select(Partner).where(Partner.name == "Flotte Demo Abidjan"))
        ).scalar_one()
        print("Seed demo OK — zone Abidjan, tarifs VTC, partenaire + 10 chauffeurs")
        print(f"Partenaire : {partner.name} ({partner_owner_phone})")
        print("Chauffeurs : +2250700000001 … +2250700000010 (OTP mock)")


if __name__ == "__main__":
    asyncio.run(main())
