from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    host: str = "127.0.0.1"
    port: int = 8000
    debug: bool = True

    database_url: str = "postgresql+asyncpg://upjunoo:upjunoo@127.0.0.1:5433/upjunoo_pro"
    redis_url: str = "redis://127.0.0.1:6379/0"

    jwt_secret: str = "dev-secret-change-me"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 24 * 7

    cors_origins: str = "http://127.0.0.1:3000,http://localhost:3000"

    sms_provider: str = "mock"
    otp_expire_seconds: int = 300

    s3_endpoint: str = "http://127.0.0.1:9000"
    s3_access_key: str = "upjunoo"
    s3_secret_key: str = "upjunoo123"
    s3_bucket: str = "upjunoo-kyc"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
