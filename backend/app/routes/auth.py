from flask import Blueprint, g, jsonify, request
from ..middleware.auth import create_access_token, require_auth
from ..middleware.rate_limit import rate_limit
from ..models import User, db
from ..utils.validators import validate_email, validate_password

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.post("/register")
@rate_limit(max_requests=15, window_seconds=60, key_prefix="register")
def register():
    data = request.get_json(silent=True) or {}
    display_name = (data.get("display_name") or "").strip()
    email = validate_email(data.get("email") or "")
    password = data.get("password") or ""

    if not display_name or len(display_name) < 2 or len(display_name) > 80:
        return (
            jsonify({"error": "Display name must be between 2 and 80 characters."}),
            400,
        )
    if not email:
        return jsonify({"error": "Please provide a valid email address."}), 400

    ok_pw, pw_err = validate_password(password)
    if not ok_pw:
        return jsonify({"error": pw_err}), 400

    existing = User.query.filter_by(email=email).first()
    if existing:
        return jsonify({"error": "An account with this email already exists."}), 409

    user = User(display_name=display_name, email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    token = create_access_token(user.id)
    return (
        jsonify(
            {
                "message": "Account created successfully.",
                "token": token,
                "user": user.to_dict(),
            }
        ),
        201,
    )


@auth_bp.post("/login")
@rate_limit(max_requests=20, window_seconds=60, key_prefix="login")
def login():
    data = request.get_json(silent=True) or {}
    email = validate_email(data.get("email") or "")
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"error": "Invalid email or password."}), 401

    token = create_access_token(user.id)
    return (
        jsonify(
            {
                "message": "Logged in successfully.",
                "token": token,
                "user": user.to_dict(),
            }
        ),
        200,
    )


@auth_bp.post("/logout")
@require_auth
def logout():
    # Stateless JWT logout: client discards token
    return jsonify({"message": "Logged out successfully."}), 200


@auth_bp.get("/me")
@require_auth
def me():
    return jsonify({"user": g.current_user.to_dict()}), 200
