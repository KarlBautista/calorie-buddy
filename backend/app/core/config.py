from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    """Application settings loaded from environment variables / .env file."""

    # ── General ──
    PROJECT_NAME: str = "Calorie Buddy API"
    VERSION: str = "0.1.0"
    DESCRIPTION: str = "A FastAPI-powered calorie tracking application"
    API_V1_STR: str = "/api/v1"

    # ── CORS ──
    ALLOWED_ORIGINS: List[str] = ["http://localhost:5173", "http://localhost:3000"]

    # ── Database ──
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/calorie-tracker"
    # Format: postgresql://username:password@host:port/database_name

    REDIS_URL: str = "redis://localhost:6379/1"
    CELERY_BROKER_URL: str = "redis://localhost:6379/2"  # broker
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/3"  # results
    # Format: redis://host:port/database_number
    # Database 1 — isolated from VRP project (which uses db 0)
    REDIS_CACHE_TTL: int = 300 # Cache expiry in seconds (5 minutes)

    # ── Auth / Security ──
    SECRET_KEY: str = "change-me-to-a-random-secret-key"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    ALGORITHM: str = "HS256"

    # ── AI / Gemini ──
    GEMINI_API_KEY: str = ""  # Set GEMINI_API_KEY in your .env file

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "case_sensitive": True,
    }


settings = Settings()
