from datetime import datetime, timezone
from flask import Blueprint, current_app, g, jsonify, request
from ..middleware.auth import require_auth
from ..models import ALLOWED_CATEGORIES, Capsule, db
from ..storage import StorageError, get_storage_adapter
from ..utils.validators import parse_utc_datetime, validate_attachment

capsules_bp = Blueprint("capsules", __name__, url_prefix="/api")


@capsules_bp.get("/capsules")
@require_auth
def list_capsules():
    now = datetime.now(timezone.utc)
    query = Capsule.query.filter_by(user_id=g.current_user.id)

    category = (request.args.get("category") or "").strip()
    if category and category != "All":
        query = query.filter_by(category=category)

    search = (request.args.get("search") or "").strip().lower()
    sort = (request.args.get("sort") or "unlock_asc").strip()
    status_filter = (request.args.get("status") or "all").strip().lower()

    capsules = query.all()
    items = []
    for cap in capsules:
        data = cap.to_dict(now_utc=now)
        if status_filter == "locked" and not data["is_locked"]:
            continue
        if status_filter == "unlocked" and data["is_locked"]:
            continue
        if search:
            # Never search inside locked capsule private messages!
            haystack = f"{data['title']} {data['category']}".lower()
            if not data["is_locked"]:
                haystack += f" {data.get('message', '')}".lower()
            if search not in haystack:
                continue
        items.append(data)

    if sort == "unlock_desc":
        items.sort(key=lambda x: x["unlock_at"], reverse=True)
    elif sort == "created_desc":
        items.sort(key=lambda x: x["created_at"], reverse=True)
    elif sort == "created_asc":
        items.sort(key=lambda x: x["created_at"])
    else:
        items.sort(key=lambda x: x["unlock_at"])

    return jsonify({"capsules": items, "server_time": now.isoformat()}), 200


@capsules_bp.post("/capsules")
@require_auth
def create_capsule():
    if request.content_type and "multipart/form-data" in request.content_type:
        title = (request.form.get("title") or "").strip()
        message = (request.form.get("message") or "").strip()
        category = (request.form.get("category") or "Personal").strip()
        raw_unlock_at = (request.form.get("unlock_at") or "").strip()
        is_private_raw = (request.form.get("is_private") or "true").strip().lower()
        is_private = is_private_raw != "false"
        uploaded_file = request.files.get("attachment") or request.files.get("photo")
    else:
        data = request.get_json(silent=True) or {}
        title = (data.get("title") or "").strip()
        message = (data.get("message") or "").strip()
        category = (data.get("category") or "Personal").strip()
        raw_unlock_at = (data.get("unlock_at") or "").strip()
        is_private = bool(data.get("is_private", True))
        uploaded_file = None

    if not title or len(title) < 2 or len(title) > 120:
        return (
            jsonify({"error": "Capsule title must be between 2 and 120 characters."}),
            400,
        )
    if not message or len(message) > 5000:
        return (
            jsonify(
                {"error": "Message is required and must be 5000 characters or fewer."}
            ),
            400,
        )
    if category not in ALLOWED_CATEGORIES:
        return (
            jsonify(
                {
                    "error": f"Invalid category. Choose from: {', '.join(ALLOWED_CATEGORIES)}."
                }
            ),
            400,
        )

    unlock_dt = parse_utc_datetime(raw_unlock_at)
    if not unlock_dt:
        return (
            jsonify({"error": "Please provide a valid ISO-8601 unlock date and time."}),
            400,
        )

    now = datetime.now(timezone.utc)
    if unlock_dt <= now:
        return (
            jsonify({"error": "Unlock date and time must be in the future."}),
            400,
        )

    attachment_key = None
    attachment_name = None
    attachment_mime = None
    attachment_size = None

    if uploaded_file and uploaded_file.filename:
        max_bytes = current_app.config["MAX_CONTENT_LENGTH"]
        file_bytes, orig_name, mime, err = validate_attachment(
            uploaded_file, max_bytes
        )
        if err:
            return jsonify({"error": err}), 400

        try:
            storage = get_storage_adapter(current_app.config)
            attachment_key = storage.save(file_bytes, orig_name, mime)
            attachment_name = orig_name
            attachment_mime = mime
            attachment_size = len(file_bytes)
        except StorageError as exc:
            return jsonify({"error": str(exc)}), 500

    capsule = Capsule(
        user_id=g.current_user.id,
        title=title,
        message=message,
        category=category,
        attachment_key=attachment_key,
        attachment_name=attachment_name,
        attachment_mime=attachment_mime,
        attachment_size=attachment_size,
        is_private=is_private,
        created_at=now,
        unlock_at=unlock_dt,
    )
    db.session.add(capsule)
    db.session.commit()

    return (
        jsonify(
            {
                "message": "Time capsule sealed successfully.",
                "capsule": capsule.to_dict(now_utc=now),
            }
        ),
        201,
    )


@capsules_bp.get("/capsules/<capsule_id>")
@require_auth
def get_capsule(capsule_id: str):
    capsule = Capsule.query.filter_by(id=capsule_id).first()
    if not capsule:
        return jsonify({"error": "Capsule not found."}), 404
    if capsule.user_id != g.current_user.id:
        return jsonify({"error": "Access denied."}), 403

    now = datetime.now(timezone.utc)
    return jsonify({"capsule": capsule.to_dict(now_utc=now)}), 200


@capsules_bp.delete("/capsules/<capsule_id>")
@require_auth
def delete_capsule(capsule_id: str):
    capsule = Capsule.query.filter_by(id=capsule_id).first()
    if not capsule:
        return jsonify({"error": "Capsule not found."}), 404
    if capsule.user_id != g.current_user.id:
        return jsonify({"error": "Access denied."}), 403

    if capsule.attachment_key:
        try:
            storage = get_storage_adapter(current_app.config)
            storage.delete(capsule.attachment_key)
        except StorageError as exc:
            return jsonify({"error": f"Failed to delete attachment: {exc}"}), 500

    db.session.delete(capsule)
    db.session.commit()
    return jsonify({"message": "Capsule deleted successfully."}), 200


@capsules_bp.get("/capsules/<capsule_id>/attachment")
@require_auth
def get_capsule_attachment(capsule_id: str):
    capsule = Capsule.query.filter_by(id=capsule_id).first()
    if not capsule:
        return jsonify({"error": "Capsule not found."}), 404
    if capsule.user_id != g.current_user.id:
        return jsonify({"error": "Access denied."}), 403

    now = datetime.now(timezone.utc)
    if not capsule.is_unlocked(now_utc=now):
        return (
            jsonify(
                {
                    "error": "This capsule is still sealed. Attachments cannot be accessed before the unlock time."
                }
            ),
            403,
        )

    if not capsule.attachment_key:
        return jsonify({"error": "This capsule has no attachment."}), 404

    download = request.args.get("download", "false").lower() == "true"
    try:
        storage = get_storage_adapter(current_app.config)
        result = storage.get_download_response(
            key=capsule.attachment_key,
            original_filename=capsule.attachment_name or "attachment",
            content_type=capsule.attachment_mime or "application/octet-stream",
            download=download,
        )
        if isinstance(result, dict):
            return jsonify(result), 200
        return result
    except StorageError as exc:
        return jsonify({"error": str(exc)}), 500


@capsules_bp.get("/dashboard/stats")
@require_auth
def dashboard_stats():
    now = datetime.now(timezone.utc)
    capsules = Capsule.query.filter_by(user_id=g.current_user.id).all()
    serialized = [c.to_dict(now_utc=now) for c in capsules]

    locked = [c for c in serialized if c["is_locked"]]
    unlocked = [c for c in serialized if not c["is_locked"]]

    locked.sort(key=lambda c: c["unlock_at"])
    recent = sorted(serialized, key=lambda c: c["created_at"], reverse=True)[:6]

    return (
        jsonify(
            {
                "stats": {
                    "total": len(serialized),
                    "locked": len(locked),
                    "unlocked": len(unlocked),
                },
                "upcoming_unlock": locked[0] if locked else None,
                "recent_capsules": recent,
                "server_time": now.isoformat(),
            }
        ),
        200,
    )
