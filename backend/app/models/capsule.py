import uuid
from datetime import datetime, timezone
from . import db

ALLOWED_CATEGORIES = [
    "Personal",
    "College Memories",
    "Future Goals",
    "Family",
    "Friendship",
    "Other",
]


def _ensure_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


class Capsule(db.Model):
    __tablename__ = "capsules"

    id = db.Column(
        db.String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    user_id = db.Column(
        db.String(36), db.ForeignKey("users.id"), nullable=False, index=True
    )
    title = db.Column(db.String(120), nullable=False)
    message = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(40), nullable=False, default="Personal")

    attachment_key = db.Column(db.String(255), nullable=True)
    attachment_name = db.Column(db.String(255), nullable=True)
    attachment_mime = db.Column(db.String(100), nullable=True)
    attachment_size = db.Column(db.Integer, nullable=True)

    is_private = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
    unlock_at = db.Column(
        db.DateTime(timezone=True), nullable=False, index=True
    )

    def is_unlocked(self, now_utc: datetime | None = None) -> bool:
        now = _ensure_utc(now_utc or datetime.now(timezone.utc))
        unlock = _ensure_utc(self.unlock_at)
        return now >= unlock

    def to_dict(self, now_utc: datetime | None = None) -> dict:
        now = _ensure_utc(now_utc or datetime.now(timezone.utc))
        created = _ensure_utc(self.created_at)
        unlock = _ensure_utc(self.unlock_at)
        unlocked = now >= unlock
        remaining_seconds = (
            0 if unlocked else max(0, int((unlock - now).total_seconds()))
        )

        payload = {
            "id": self.id,
            "user_id": self.user_id,
            "title": self.title,
            "category": self.category,
            "is_private": self.is_private,
            "has_attachment": bool(self.attachment_key),
            "created_at": created.isoformat(),
            "unlock_at": unlock.isoformat(),
            "server_time": now.isoformat(),
            "status": "unlocked" if unlocked else "locked",
            "is_locked": not unlocked,
            "time_remaining_seconds": remaining_seconds,
        }

        # Security rule: NEVER expose private message or attachment metadata when locked
        if unlocked:
            payload["message"] = self.message
            payload["attachment_name"] = self.attachment_name
            payload["attachment_mime"] = self.attachment_mime
            payload["attachment_size"] = self.attachment_size

        return payload
