import uuid
from pathlib import Path
import requests
from werkzeug.utils import secure_filename
from .base import StorageAdapter, StorageError


class SupabaseStorageAdapter(StorageAdapter):
    provider_name = "supabase"

    def __init__(self, supabase_url: str, service_role_key: str, bucket: str):
        if not supabase_url or not service_role_key or not bucket:
            raise StorageError(
                "SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and SUPABASE_STORAGE_BUCKET "
                "must be configured when STORAGE_PROVIDER=supabase."
            )
        self.base_url = supabase_url.rstrip("/")
        self.service_role_key = service_role_key
        self.bucket = bucket

    def _headers(self, extra: dict | None = None) -> dict:
        headers = {
            "Authorization": f"Bearer {self.service_role_key}",
            "apikey": self.service_role_key,
        }
        if extra:
            headers.update(extra)
        return headers

    def save(self, file_bytes: bytes, original_filename: str, content_type: str) -> str:
        safe_name = secure_filename(original_filename) or "attachment"
        ext = Path(safe_name).suffix.lower()
        key = f"capsules/{uuid.uuid4().hex}{ext}"
        url = f"{self.base_url}/storage/v1/object/{self.bucket}/{key}"
        try:
            resp = requests.post(
                url,
                headers=self._headers(
                    {
                        "Content-Type": content_type or "application/octet-stream",
                        "x-upsert": "false",
                    }
                ),
                data=file_bytes,
                timeout=20,
            )
            if resp.status_code not in (200, 201):
                raise StorageError(
                    f"Supabase Storage upload failed ({resp.status_code}): {resp.text}"
                )
        except requests.RequestException as exc:
            raise StorageError(f"Supabase Storage request failed: {exc}") from exc
        return key

    def get_download_response(
        self, key: str, original_filename: str, content_type: str, download: bool = False
    ) -> dict:
        url = f"{self.base_url}/storage/v1/object/sign/{self.bucket}/{key}"
        try:
            resp = requests.post(
                url,
                headers=self._headers({"Content-Type": "application/json"}),
                json={"expiresIn": 120},
                timeout=15,
            )
            if resp.status_code != 200:
                raise StorageError(
                    f"Supabase signed URL failed ({resp.status_code}): {resp.text}"
                )
            data = resp.json()
            signed_path = data.get("signedURL") or data.get("signedUrl")
            if not signed_path:
                raise StorageError("Supabase did not return a signed URL.")
            full_url = (
                signed_path
                if signed_path.startswith("http")
                else f"{self.base_url}/storage/v1{signed_path}"
            )
            if download:
                sep = "&" if "?" in full_url else "?"
                safe_name = secure_filename(original_filename) or "attachment"
                full_url = f"{full_url}{sep}download={safe_name}"
            return {"signed_url": full_url, "expires_in": 120, "provider": "supabase"}
        except requests.RequestException as exc:
            raise StorageError(f"Supabase Storage request failed: {exc}") from exc

    def delete(self, key: str) -> None:
        if not key:
            return
        url = f"{self.base_url}/storage/v1/object/{self.bucket}/{key}"
        try:
            resp = requests.delete(url, headers=self._headers(), timeout=15)
            if resp.status_code not in (200, 204, 404):
                raise StorageError(
                    f"Supabase Storage delete failed ({resp.status_code}): {resp.text}"
                )
        except requests.RequestException as exc:
            raise StorageError(f"Supabase Storage delete failed: {exc}") from exc
