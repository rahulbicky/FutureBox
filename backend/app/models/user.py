import json
import uuid
from datetime import datetime, timezone
from werkzeug.security import generate_password_hash, check_password_hash
from . import db


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(
        db.String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    display_name = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    preferences_json = db.Column(
        db.Text,
        nullable=False,
        default='{"email_reminders": true, "compact_view": false}',
    )
    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    capsules = db.relationship(
        "Capsule", backref="owner", lazy=True, cascade="all, delete-orphan"
    )

    def set_password(self, password: str) -> None:
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

    @property
    def preferences(self) -> dict:
        try:
            return json.loads(self.preferences_json or "{}")
        except (ValueError, TypeError):
            return {"email_reminders": True, "compact_view": False}

    @preferences.setter
    def preferences(self, value: dict) -> None:
        self.preferences_json = json.dumps(value or {})

    def to_dict(self) -> dict:
        created = self.created_at
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        return {
            "id": self.id,
            "display_name": self.display_name,
            "email": self.email,
            "preferences": self.preferences,
            "created_at": created.isoformat(),
        }
