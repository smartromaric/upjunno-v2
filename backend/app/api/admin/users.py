from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import require_roles
from app.database import get_db
from app.models.enums import AccountStatus, UserRole
from app.models.user import User

router = APIRouter(prefix="/admin/users", tags=["admin-users"])


class UserRow(BaseModel):
    id: str
    phone: str
    full_name: str | None
    role: UserRole
    account_status: AccountStatus
    is_verified: bool


class UserStatusBody(BaseModel):
    account_status: AccountStatus


@router.get("", response_model=list[UserRow])
async def list_users(
    role: UserRole | None = None,
    limit: int = 50,
    _: User = Depends(require_roles(UserRole.admin)),
    db: AsyncSession = Depends(get_db),
) -> list[UserRow]:
    q = select(User).order_by(User.created_at.desc()).limit(min(limit, 100))
    if role:
        q = q.where(User.role == role)
    result = await db.execute(q)
    return [
        UserRow(
            id=str(u.id),
            phone=u.phone,
            full_name=u.full_name,
            role=u.role,
            account_status=u.account_status,
            is_verified=u.is_verified,
        )
        for u in result.scalars().all()
    ]


@router.patch("/{user_id}/status", response_model=UserRow)
async def update_user_status(
    user_id: UUID,
    body: UserStatusBody,
    _: User = Depends(require_roles(UserRole.admin)),
    db: AsyncSession = Depends(get_db),
) -> UserRow:
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(404, "Utilisateur introuvable")
    user.account_status = body.account_status
    user.is_active = body.account_status == AccountStatus.active
    await db.commit()
    await db.refresh(user)
    return UserRow(
        id=str(user.id),
        phone=user.phone,
        full_name=user.full_name,
        role=user.role,
        account_status=user.account_status,
        is_verified=user.is_verified,
    )
