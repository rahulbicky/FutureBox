from .base import StorageAdapter, StorageError
from .local_storage import LocalStorageAdapter
from .s3_storage import S3StorageAdapter
from .supabase_storage import SupabaseStorageAdapter


def get_storage_adapter(config: dict) -> StorageAdapter:
    provider = (config.get("STORAGE_PROVIDER") or "local").strip().lower()
    if provider == "local":
        return LocalStorageAdapter(config["LOCAL_STORAGE_DIR"])
    if provider == "s3":
        return S3StorageAdapter(
            bucket=config.get("AWS_S3_BUCKET", ""),
            region=config.get("AWS_REGION", ""),
        )
    if provider == "supabase":
        return SupabaseStorageAdapter(
            supabase_url=config.get("SUPABASE_URL", ""),
            service_role_key=config.get("SUPABASE_SERVICE_ROLE_KEY", ""),
            bucket=config.get("SUPABASE_STORAGE_BUCKET", ""),
        )
    raise StorageError(
        f"Unsupported STORAGE_PROVIDER '{provider}'. Expected 'local', 's3', or 'supabase'."
    )
