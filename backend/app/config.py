import os
import secrets
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(BASE_DIR / ".env")


def _get_or_create_dev_secret(env_var: str, app_env: str) -> str:
    value = os.getenv(env_var, "").strip()
    if value:
        return value
    if app_env == "production":
        raise RuntimeError(
            f"{env_var} must be set explicitly when APP_ENV=production."
        )
    # Persist ephemeral dev secret in memory for the process
    return secrets.token_urlsafe(48)


class Config:
    APP_ENV = os.getenv("APP_ENV", "development").strip().lower()
    IS_PRODUCTION = APP_ENV == "production"

    SECRET_KEY = _get_or_create_dev_secret("SECRET_KEY", APP_ENV)
    JWT_SECRET_KEY = _get_or_create_dev_secret("JWT_SECRET_KEY", APP_ENV)
    JWT_EXPIRATION_HOURS = int(os.getenv("JWT_EXPIRATION_HOURS", "24"))

    # Database
    _raw_db_url = os.getenv("DATABASE_URL", "").strip()
    if not _raw_db_url:
        _default_db = BASE_DIR / "backend" / "futurebox.db"
        _raw_db_url = f"sqlite:///{_default_db.as_posix()}"
    elif _raw_db_url.startswith("postgres://"):
        # SQLAlchemy 2.x requires postgresql://
        _raw_db_url = _raw_db_url.replace("postgres://", "postgresql://", 1)
    SQLALCHEMY_DATABASE_URI = _raw_db_url
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Storage
    STORAGE_PROVIDER = os.getenv("STORAGE_PROVIDER", "local").strip().lower()
    LOCAL_STORAGE_DIR = str(
        Path(
            os.getenv(
                "LOCAL_STORAGE_DIR",
                str(BASE_DIR / "backend" / "private_uploads"),
            )
        ).resolve()
    )
    MAX_UPLOAD_SIZE_MB = int(os.getenv("MAX_UPLOAD_SIZE_MB", "5"))
    MAX_CONTENT_LENGTH = MAX_UPLOAD_SIZE_MB * 1024 * 1024

    # AWS S3
    AWS_REGION = os.getenv("AWS_REGION", "").strip()
    AWS_S3_BUCKET = os.getenv("AWS_S3_BUCKET", "").strip()

    # Supabase
    SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    SUPABASE_STORAGE_BUCKET = os.getenv(
        "SUPABASE_STORAGE_BUCKET", "futurebox-capsules"
    ).strip()

    # CORS
    CORS_ORIGINS = [
        o.strip()
        for o in os.getenv(
            "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if o.strip()
    ]

    # Demo Seeding (never enabled in production)
    ALLOW_DEMO_SEED = (
        not IS_PRODUCTION
        and os.getenv("ALLOW_DEMO_SEED", "true").strip().lower() == "true"
    )
