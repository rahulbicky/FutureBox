from datetime import datetime, timedelta, timezone
from functools import wraps
import jwt
from flask import current_app, g, jsonify, request
from ..models import User


def create_access_token(user_id: str) -> str:
    now = datetime.now(timezone.utc)
    hours = current_app.config.get("JWT_EXPIRATION_HOURS", 24)
    payload = {
        "sub": user_id,
        "iat": now,
        "exp": now + timedelta(hours=hours),
    }
    return jwt.encode(
        payload,
        current_app.config["JWT_SECRET_KEY"],
        algorithm="HS256",
    )


def decode_access_token(token: str) -> dict:
    return jwt.decode(
        token,
        current_app.config["JWT_SECRET_KEY"],
        algorithms=["HS256"],
    )


def _extract_token() -> str | None:
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        token = auth_header.split(" ", 1)[1].strip()
        if token:
            return token
    # Also support token query param for direct authenticated <img>/<a download> requests if needed
    query_token = request.args.get("token", "").strip()
    if query_token:
        return query_token
    return None


def require_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = _extract_token()
        if not token:
            return jsonify({"error": "Authentication required."}), 401
        try:
            payload = decode_access_token(token)
            user_id = payload.get("sub")
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Session expired. Please log in again."}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid authentication token."}), 401

        user = User.query.filter_by(id=user_id).first()
        if not user:
            return jsonify({"error": "User account not found."}), 401

        g.current_user = user
        return fn(*args, **kwargs)

    return wrapper
