from pydantic import BaseModel, Field

from app.models.enums import UserRole


class OtpRequest(BaseModel):
    phone: str = Field(..., examples=["+2250586987934"])


class OtpVerify(BaseModel):
    phone: str
    code: str = Field(..., min_length=6, max_length=6)
    role: UserRole = UserRole.client
    full_name: str | None = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    role: UserRole


class UserOut(BaseModel):
    id: str
    phone: str
    full_name: str | None
    role: UserRole
    is_verified: bool

    model_config = {"from_attributes": True}
