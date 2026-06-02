from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import require_roles
from app.database import get_db
from app.models.enums import KycDocStatus, UserRole
from app.models.kyc import KycDocument
from app.models.user import User

router = APIRouter(prefix="/admin/kyc", tags=["admin-kyc"])


class KycRow(BaseModel):
    id: str
    user_id: str
    driver_id: str | None
    doc_type: str
    status: KycDocStatus
    front_url: str | None
    review_reason: str | None


class KycReviewBody(BaseModel):
    status: KycDocStatus
    review_reason: str | None = None


@router.get("", response_model=list[KycRow])
async def list_kyc(
    status: KycDocStatus | None = KycDocStatus.pending,
    limit: int = 40,
    _: User = Depends(require_roles(UserRole.admin)),
    db: AsyncSession = Depends(get_db),
) -> list[KycRow]:
    q = select(KycDocument).order_by(KycDocument.created_at.desc()).limit(min(limit, 100))
    if status:
        q = q.where(KycDocument.status == status)
    result = await db.execute(q)
    return [
        KycRow(
            id=str(d.id),
            user_id=str(d.user_id),
            driver_id=str(d.driver_id) if d.driver_id else None,
            doc_type=d.doc_type.value,
            status=d.status,
            front_url=d.front_url,
            review_reason=d.review_reason,
        )
        for d in result.scalars().all()
    ]


@router.patch("/{doc_id}", response_model=KycRow)
async def review_kyc(
    doc_id: UUID,
    body: KycReviewBody,
    admin: User = Depends(require_roles(UserRole.admin)),
    db: AsyncSession = Depends(get_db),
) -> KycRow:
    if body.status not in (KycDocStatus.approved, KycDocStatus.rejected):
        raise HTTPException(400, "Statut doit être approved ou rejected")
    doc = await db.get(KycDocument, doc_id)
    if not doc:
        raise HTTPException(404, "Document introuvable")
    doc.status = body.status
    doc.review_reason = body.review_reason
    doc.reviewed_by = admin.id
    await db.commit()
    await db.refresh(doc)
    return KycRow(
        id=str(doc.id),
        user_id=str(doc.user_id),
        driver_id=str(doc.driver_id) if doc.driver_id else None,
        doc_type=doc.doc_type.value,
        status=doc.status,
        front_url=doc.front_url,
        review_reason=doc.review_reason,
    )
