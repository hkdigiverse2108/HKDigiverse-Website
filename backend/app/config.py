from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    BACKEND_PORT: int = 8000
    CORS_ORIGINS: str = "http://localhost:4173,http://localhost:5173"

    MONGODB_URL: str = "mongodb+srv://harikrushndigiskill:RIk1GdbpUr5kV6fy@cluster0.h7vs1yf.mongodb.net/"
    MONGODB_DB_NAME: str = "hk_digiverse"

    REDIS_URL: str = "redis://redis:6379/0"
    REDIS_TTL_SECONDS: int = 300

    JWT_SECRET: str = "hk_digiverse_super_secret_key_change_in_prod_2026"
    JWT_REFRESH_SECRET: str = "hk_digiverse_refresh_secret_key_change_in_prod_2026"
    JWT_ACCESS_EXPIRE_MINUTES: int = 30
    JWT_REFRESH_EXPIRE_DAYS: int = 7
    COOKIE_SECURE: bool = False

    ADMIN_BOOTSTRAP_EMAIL: str = "pramitmangukiya602@gmail.com"
    ADMIN_BOOTSTRAP_PASSWORD: str = "Admin@123"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
