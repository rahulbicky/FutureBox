from pathlib import Path
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.exceptions import RequestEntityTooLarge
from .config import Config
from .models import db
from .routes import auth_bp, capsules_bp, profile_bp, system_bp


def create_app(test_config: dict | None = None) -> Flask:
    app = Flask(__name__, static_folder=None)
    app.config.from_object(Config)
    if test_config:
        app.config.update(test_config)

    # Ensure private local upload directory exists
    Path(app.config["LOCAL_STORAGE_DIR"]).mkdir(parents=True, exist_ok=True)

    db.init_app(app)

    CORS(
        app,
        resources={r"/api/*": {"origins": app.config.get("CORS_ORIGINS", ["*"])}},
        supports_credentials=False,
    )

    # Register API blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(capsules_bp)
    app.register_blueprint(profile_bp)
    app.register_blueprint(system_bp)

    # Security headers
    @app.after_request
    def add_security_headers(response):
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        return response

    # Consistent JSON error handlers
    @app.errorhandler(RequestEntityTooLarge)
    def handle_file_too_large(_err):
        max_mb = app.config.get("MAX_UPLOAD_SIZE_MB", 5)
        return (
            jsonify({"error": f"Uploaded file exceeds the {max_mb} MB size limit."}),
            413,
        )

    @app.errorhandler(404)
    def handle_not_found(err):
        # Serve built React SPA for non-API routes in production
        dist_dir = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
        if dist_dir.is_dir():
            index_file = dist_dir / "index.html"
            if index_file.is_file():
                return send_from_directory(dist_dir, "index.html")
        return jsonify({"error": "Resource not found."}), 404

    @app.errorhandler(500)
    def handle_internal_error(_err):
        if app.config.get("IS_PRODUCTION"):
            return jsonify({"error": "An unexpected server error occurred."}), 500
        return jsonify({"error": "Internal server error."}), 500

    # Serve built React frontend if present (single-service production mode)
    dist_dir = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
    if dist_dir.is_dir():

        @app.route("/", defaults={"path": ""})
        @app.route("/<path:path>")
        def serve_spa(path: str):
            if path.startswith("api/"):
                return jsonify({"error": "API endpoint not found."}), 404
            candidate = (dist_dir / path).resolve()
            if path and dist_dir in candidate.parents and candidate.is_file():
                return send_from_directory(dist_dir, path)
            return send_from_directory(dist_dir, "index.html")

    with app.app_context():
        db.create_all()

    return app
