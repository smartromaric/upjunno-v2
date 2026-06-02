"""Upload fichiers KYC vers MinIO (remplace Supabase Storage)."""

from __future__ import annotations

import uuid
from io import BytesIO

from minio import Minio
from minio.error import S3Error

from app.config import settings

_client: Minio | None = None


def _client_instance() -> Minio:
    global _client
    if _client is None:
        endpoint = settings.s3_endpoint.replace("http://", "").replace("https://", "")
        secure = settings.s3_endpoint.startswith("https://")
        _client = Minio(
            endpoint,
            access_key=settings.s3_access_key,
            secret_key=settings.s3_secret_key,
            secure=secure,
        )
    return _client


def ensure_bucket() -> None:
    client = _client_instance()
    if not client.bucket_exists(settings.s3_bucket):
        client.make_bucket(settings.s3_bucket)


def upload_bytes(
    data: bytes,
    *,
    content_type: str,
    folder: str = "kyc",
    filename: str | None = None,
) -> str:
    ensure_bucket()
    name = filename or f"{uuid.uuid4().hex}"
    object_name = f"{folder}/{name}"
    client = _client_instance()
    client.put_object(
        settings.s3_bucket,
        object_name,
        BytesIO(data),
        length=len(data),
        content_type=content_type,
    )
    base = settings.s3_endpoint.rstrip("/")
    return f"{base}/{settings.s3_bucket}/{object_name}"


def public_url(object_name: str) -> str:
    base = settings.s3_endpoint.rstrip("/")
    return f"{base}/{settings.s3_bucket}/{object_name}"
