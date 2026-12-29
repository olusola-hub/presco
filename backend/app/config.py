from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    app_name: str = "PressPoint"
    api_v1_prefix: str = "/api/v1"

    app_secret_key: str = "dev-only-change-before-production"
    release_code_encryption_key: str = ""

    database_url: str = "postgresql+psycopg://presspoint:presspoint_dev_only@localhost:5432/presspoint"

    cookie_secure: bool = False
    cookie_samesite: str = "lax"
    session_ttl_hours: int = 168
    allowed_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    storage_backend: str = "local"
    photo_storage_dir: str = "/data/photos"

    default_platform_fee_kobo: int = 15000
    default_dispute_window_hours: int = 24
    default_photo_retention_days: int = 30

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]

    @property
    def is_production(self) -> bool:
        return self.app_env.lower() == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
