"""Crée un utilisateur admin pour tester le back-office."""

import asyncio

from sqlalchemy import select

from app.database import SessionLocal, init_db
from app.models.enums import UserRole
from app.models.user import User


async def main() -> None:
    await init_db()
    async with SessionLocal() as db:
        phone = "+2250700000000"
        result = await db.execute(select(User).where(User.phone == phone))
        user = result.scalar_one_or_none()
        if not user:
            user = User(phone=phone, full_name="Super Admin", role=UserRole.admin, is_verified=True)
            db.add(user)
            await db.commit()
            print(f"Admin créé : {phone}")
        else:
            user.role = UserRole.admin
            await db.commit()
            print(f"Admin existant : {phone}")
        print("1. POST /api/v1/auth/otp/request avec ce téléphone")
        print("2. Voir le code OTP dans les logs serveur (SMS_PROVIDER=mock)")
        print("3. POST /api/v1/auth/otp/verify → JWT admin")
        print("4. GET /api/v1/admin/live/map avec Authorization: Bearer <token>")


if __name__ == "__main__":
    asyncio.run(main())
