from flask import Blueprint, g, jsonify, request
from ..middleware.auth import require_auth
from ..models import db
from ..utils.validators import validate_password

profile_bp = Blueprint("profile", __name__, url_prefix="/api/profile")


@profile_bp.get("")
@require_auth
def get_profile():
    return jsonify({"user": g.current_user.to_dict()}), 200


@profile_bp.put("")
@require_auth
def update_profile():
    data = request.get_json(silent=True) or {}
    user = g.current_user

    if "display_name" in data:
        display_name = (data.get("display_name") or "").strip()
        if not display_name or len(display_name) < 2 or len(display_name) > 80:
            return (
                jsonify(
                    {"error": "Display name must be between 2 and 80 characters."}
                ),
                400,
            )
        user.display_name = display_name

    if "preferences" in data and isinstance(data["preferences"], dict):
        prefs = dict(user.preferences)
        for key in ("email_reminders", "compact_view"):
            if key in data["preferences"]:
                prefs[key] = bool(data["preferences"][key])
        user.preferences = prefs

    db.session.commit()
    return (
        jsonify(
            {
                "message": "Profile updated successfully.",
                "user": user.to_dict(),
            }
        ),
        200,
    )


@profile_bp.put("/password")
@require_auth
def change_password():
    data = request.get_json(silent=True) or {}
    current_password = data.get("current_password") or ""
    new_password = data.get("new_password") or ""

    user = g.current_user
    if not user.check_password(current_password):
        return jsonify({"error": "Current password is incorrect."}), 400

    ok_pw, pw_err = validate_password(new_password)
    if not ok_pw:
        return jsonify({"error": pw_err}), 400

    user.set_password(new_password)
    db.session.commit()
    return jsonify({"message": "Password updated successfully."}), 200
