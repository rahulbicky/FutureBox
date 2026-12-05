import re
from datetime import datetime, timezone
from pathlib import Path
from werkzeug.datastructures import FileStorage

EMAIL_REGEX = re.compile(r"^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$")

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".pdf", ".txt"}
ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "application/pdf",
    "text/plain",
}


def validate_email(email: str) -> str | None:
    cleaned = (email or "").strip().lower()
    if not cleaned or not EMAIL_REGEX.match(cleaned) or len(cleaned) > 255:
        return None
    return cleaned


def validate_password(password: str) -> tuple[bool, str | None]:
    if not password or len(password) < 8:
        return False, "Password must be at least 8 characters long."
    if len(password) > 128:
        return False, "Password must be 128 characters or fewer."
    return True, None


def parse_utc_datetime(raw_value: str) -> datetime | None:
    if not raw_value or not isinstance(raw_value, str):
        return None
    text = raw_value.strip()
    if text.endswith("Z"):
        text = text[:-1] + "+00:00"
    try:
        dt = datetime.fromisoformat(text)
    except ValueError:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def validate_attachment(
    file: FileStorage, max_bytes: int
) -> tuple[bytes | None, str | None, str | None, str | None]:
    """Validate uploaded file type, extension, and size. Returns (bytes, filename, mime, error)."""
    if not file or not file.filename:
        return None, None, None, "Empty file uploaded."

    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        return (
            None,
            None,
            None,
            "Unsupported file type. Allowed: JPG, JPEG, PNG, WEBP, GIF, PDF, TXT.",
        )

    mime = (file.mimetype or "").lower()
    if mime and mime not in ALLOWED_MIME_TYPES:
        return None, None, None, f"Unsupported MIME type: {mime}."

    data = file.read()
    if not data:
        return None, None, None, "Uploaded file is empty."
    if len(data) > max_bytes:
        max_mb = max(1, max_bytes // (1024 * 1024))
        return None, None, None, f"File exceeds maximum allowed size of {max_mb} MB."

    return data, file.filename, mime or "application/octet-stream", None
