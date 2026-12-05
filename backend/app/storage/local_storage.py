import os
import uuid
from pathlib import Path
from flask import send_file, Response
from werkzeug.utils import secure_filename
from .base import StorageAdapter, StorageError


class LocalStorageAdapter(StorageAdapter):
    provider_name = "local"

    def __init__(self, base_dir: str):
        self.base_dir = Path(base_dir).resolve()
        self.base_dir.mkdir(parents=True, exist_ok=True)

    def _safe_path(self, key: str) -> Path:
        # Prevent path traversal by resolving and ensuring containment
        candidate = (self.base_dir / key).resolve()
        if self.base_dir not in candidate.parents:
            raise StorageError("Invalid storage key path.")
        return candidate

    def save(self, file_bytes: bytes, original_filename: str, content_type: str) -> str:
        safe_name = secure_filename(original_filename) or "attachment"
        ext = Path(safe_name).suffix.lower()
        key = f"{uuid.uuid4().hex}{ext}"
        target = self._safe_path(key)
        try:
            target.write_bytes(file_bytes)
        except OSError as exc:
            raise StorageError(f"Failed to save file locally: {exc}") from exc
        return key

    def get_download_response(
        self, key: str, original_filename: str, content_type: str, download: bool = False
    ) -> Response:
        target = self._safe_path(key)
        if not target.is_file():
            raise StorageError("Attachment file not found in local storage.")
        return send_file(
            target,
            mimetype=content_type or "application/octet-stream",
            as_attachment=download,
            download_name=original_filename or target.name,
            conditional=True,
        )

    def delete(self, key: str) -> None:
        if not key:
            return
        try:
            target = self._safe_path(key)
            if target.is_file():
                os.remove(target)
        except OSError as exc:
            raise StorageError(f"Failed to delete local file: {exc}") from exc
