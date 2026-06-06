"""
──────────────────────────────────────────────
Application Configuration
──────────────────────────────────────────────
Centralised settings loaded from environment variables.
Uses pydantic-settings for type-safe config management.
"""

from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """
    All application settings are declared here.
    Values are read from the .env file automatically.
    """

    # ─── Database ────────────────────────────
    DATABASE_URL: str = "postgresql://postgres:password@localhost:5432/auth_db"

    # ─── JWT ─────────────────────────────────
    JWT_SECRET_KEY: str = "change-me-to-a-random-secret"
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30
    #redis_url: str = "redis://localhost:6379"
    # ─── Google OAuth ────────────────────────
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = None
    REDIS_URL: str = "rediss://default:gQAAAAAAAatnAAIgcDI2OTdkOGNhYzZmNmQ0Y2E5OTg5MzJiNWM3NDM0MzI0Yw@busy-duckling-109415.upstash.io:6379"
    # ─── App ─────────────────────────────────
    FRONTEND_URL: str = "http://127.0.0.1:3000"
    BACKEND_URL: str = "http://localhost:8000"

    # ─── SMTP Settings ────────────────────────
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    """
    Returns a cached Settings instance so we don't
    re-read the .env file on every request.
    """
    return Settings()
