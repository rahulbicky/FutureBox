from abc import ABC, abstractmethod
from flask import Response


class StorageError(Exception):
    """Raised when a configured storage provider fails or is misconfigured."""


class StorageAdapter(ABC):
    provider_name: str = "base"

    @abstractmethod
    def save(self, file_bytes: bytes, original_filename: str, content_type: str) -> str:
        """Persist file bytes privately and return an opaque storage key."""

    @abstractmethod
    def get_download_response(
        self, key: str, original_filename: str, content_type: str, download: bool = False
    ) -> Response | dict:
        """Return either a Flask Response (local stream) or a signed URL payload."""

    @abstractmethod
    def delete(self, key: str) -> None:
        """Delete the stored object for the given key."""
