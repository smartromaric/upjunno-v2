from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.database import get_db
from app.models.enums import KycDocStatus, KycDocType, UserRole
from app.models.kyc import KycDocument
from app.models.user import User
from app.services.storage_service import upload_bytes

router = APIRouter(prefix="/storage", tags=["storage"])

ALLOWED = {"image/jpeg", "image/png", "image/webp", "application/pdf"}
MAX_BYTES = 8 * 1024 * 1024


@router.post("/upload")
async def upload_kyc_file(
    doc_type: KycDocType,
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    if file.content_type not in ALLOWED:
        raise HTTPException(400, "Type de fichier non autorisé (JPEG, PNG, WebP, PDF)")

    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(400, "Fichier trop volumineux (max 8 Mo)")

    url = upload_bytes(
        data,
        content_type=file.content_type or "application/octet-stream",
        folder=f"kyc/{user.id}",
        filename=file.filename,
    )

    driver_id = user.id if user.role == UserRole.driver else None
    doc = KycDocument(
        user_id=user.id,
        driver_id=driver_id,
        doc_type=doc_type,
        front_url=url,
        status=KycDocStatus.pending,
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)

    return {
        "id": str(doc.id),
        "url": url,
        "doc_type": doc.doc_type.value,
        "status": doc.status.value,
    }
