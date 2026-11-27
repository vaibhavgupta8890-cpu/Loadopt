import logging
import os
import secrets
from pathlib import Path
from typing import Optional
from dotenv import load_dotenv

logger = logging.getLogger(__name__)

# Load .env file from backend or root directory (local development)
root_dir = Path(__file__).resolve().parent.parent.parent
backend_dir = Path(__file__).resolve().parent.parent

if os.getenv("ENVIRONMENT", "development").strip().lower() != "production":
    if (backend_dir / ".env").exists():
        load_dotenv(dotenv_path=backend_dir / ".env")
    elif (root_dir / ".env").exists():
        load_dotenv(dotenv_path=root_dir / ".env")
    else:
        load_dotenv()


def normalize_database_url(raw_url: str) -> str:
    """Normalize local SQLite, Vercel /tmp SQLite, and cloud PostgreSQL URLs for SQLAlchemy 2.0."""
    url = raw_url.strip()
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url[len("postgres://"):]
    if url.startswith("postgresql://"):
        return "postgresql+psycopg://" + url[len("postgresql://"):]
    if url.startswith("sqlite:///./"):
        sqlite_file = url[len("sqlite:///./"):]
        if os.getenv("VERCEL"):
            return f"sqlite:////tmp/{Path(sqlite_file).name}"
        return f"sqlite:///{(root_dir / sqlite_file).as_posix()}"
    return url


def _resolve_secret_key(environment: str) -> str:
    """Resolve JWT signing key from environment without embedding static secrets in code."""
    configured = os.getenv("SECRET_KEY", "").strip()
    if configured:
        return configured
    if environment.lower() == "production":
        logger.warning(
            "SECRET_KEY environment variable is not set; using an ephemeral process signing key."
        )
    return secrets.token_urlsafe(32)


def _resolve_cors_origins(environment: str) -> list[str]:
    """Parse allowed CORS origins from env without defaulting to localhost in production."""
    cors_str = os.getenv("CORS_ORIGINS", "").strip()
    if cors_str:
        return [origin.strip().rstrip("/") for origin in cors_str.split(",") if origin.strip()]
    if environment.lower() == "development":
        return ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"]
    return []


class Settings:
    PROJECT_NAME: str = os.getenv("APP_NAME", "LoadOpt — Smart Truck Loading and Delivery Optimization")
    ENVIRONMENT: str = os.getenv(
        "ENVIRONMENT",
        "production" if os.getenv("VERCEL") else "development",
    ).strip()
    DEBUG: bool = os.getenv(
        "DEBUG",
        "False" if os.getenv("ENVIRONMENT", "development").strip().lower() == "production" else "True",
    ).lower() in ("true", "1", "yes")

    # Security
    SECRET_KEY: str = _resolve_secret_key(ENVIRONMENT)
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "480"))

    # Database URL resolution (PostgreSQL in cloud, SQLite local fallback)
    DATABASE_URL: str = normalize_database_url(os.getenv("DATABASE_URL", "sqlite:///./loadopt.db"))

    # CORS
    CORS_ORIGINS: list[str] = _resolve_cors_origins(ENVIRONMENT)
    CORS_ORIGIN_REGEX: Optional[str] = (
        os.getenv("CORS_ORIGIN_REGEX", "").strip()
        or (
            r"^https://([a-zA-Z0-9-]+\.)*(vercel\.app|netlify\.app)$"
            if ENVIRONMENT.lower() == "production" and not CORS_ORIGINS
            else None
        )
    )

    # Bootstrap options
    AUTO_SEED_DEMO: bool = os.getenv("AUTO_SEED_DEMO", "true").lower() in ("true", "1", "yes")


settings = Settings()
