from datetime import datetime, timezone
from flask import Blueprint, current_app, jsonify

system_bp = Blueprint("system", __name__, url_prefix="/api")


@system_bp.get("/health")
def health():
    return (
        jsonify(
            {
                "status": "ok",
                "service": "FutureBox API",
                "server_time": datetime.now(timezone.utc).isoformat(),
            }
        ),
        200,
    )


@system_bp.get("/system/info")
def system_info():
    provider = current_app.config.get("STORAGE_PROVIDER", "local")
    db_uri = current_app.config.get("SQLALCHEMY_DATABASE_URI", "")
    db_type = "PostgreSQL" if "postgresql" in db_uri else "SQLite"

    provider_labels = {
        "local": "Local Server Storage",
        "s3": "AWS S3 Private Bucket",
        "supabase": "Supabase Private Storage",
    }

    return (
        jsonify(
            {
                "app_name": "FutureBox",
                "version": "1.0.0",
                "environment": current_app.config.get("APP_ENV", "development"),
                "storage_provider": provider,
                "storage_label": provider_labels.get(provider, provider),
                "database_engine": db_type,
                "max_upload_size_mb": current_app.config.get("MAX_UPLOAD_SIZE_MB", 5),
                "aws_configured": bool(
                    provider == "s3"
                    and current_app.config.get("AWS_S3_BUCKET")
                    and current_app.config.get("AWS_REGION")
                ),
                "supabase_configured": bool(
                    provider == "supabase"
                    and current_app.config.get("SUPABASE_URL")
                    and current_app.config.get("SUPABASE_STORAGE_BUCKET")
                ),
                "server_time": datetime.now(timezone.utc).isoformat(),
            }
        ),
        200,
    )
