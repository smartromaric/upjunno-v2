from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.core.security import create_access_token
from app.database import get_db
from app.models.driver import Driver
from app.models.enums import UserRole
from app.models.user import User
from app.models.wallet import Wallet
from app.schemas.auth import OtpRequest, OtpVerify, TokenResponse, UserOut
from app.services.redis_service import send_otp, verify_otp

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/otp/request")
async def request_otp(body: OtpRequest) -> dict:
    await send_otp(body.phone)
    return {"ok": True, "message": "Code envoyé (mock: voir logs serveur)"}


@router.post("/otp/verify", response_model=TokenResponse)
async def verify_otp_login(body: OtpVerify, db: AsyncSession = Depends(get_db)) -> TokenResponse:
    if not await verify_otp(body.phone, body.code):
        raise HTTPException(status_code=400, detail="Code OTP invalide ou expiré")

    result = await db.execute(select(User).where(User.phone == body.phone))
    user = result.scalar_one_or_none()
    if not user:
        user = User(phone=body.phone, role=body.role, full_name=body.full_name, is_verified=True)
        db.add(user)
        await db.flush()
        if body.role == UserRole.driver:
            db.add(Driver(id=user.id))
        if body.role in (UserRole.client, UserRole.driver):
            db.add(Wallet(user_id=user.id))
    else:
        user.is_verified = True
        if body.full_name:
            user.full_name = body.full_name
        if body.role == UserRole.driver:
            existing = await db.get(Driver, user.id)
            if not existing:
                db.add(Driver(id=user.id))
        if body.role in (UserRole.client, UserRole.driver):
            w = await db.execute(select(Wallet).where(Wallet.user_id == user.id))
            if not w.scalar_one_or_none():
                db.add(Wallet(user_id=user.id))
    await db.commit()
    await db.refresh(user)

    token = create_access_token(str(user.id), {"role": user.role.value})
    return TokenResponse(
        access_token=token,
        user_id=str(user.id),
        role=user.role,
    )


@router.get("/me", response_model=UserOut)
async def me(user: User = Depends(get_current_user)) -> UserOut:
    return UserOut(
        id=str(user.id),
        phone=user.phone,
        full_name=user.full_name,
        role=user.role,
        is_verified=user.is_verified,
    )
