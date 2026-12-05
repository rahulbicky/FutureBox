import io
from datetime import datetime, timedelta, timezone
import pytest
from pathlib import Path
from app import create_app
from app.config import normalize_database_url
from app.middleware.rate_limit import clear_rate_limits
from app.models import Capsule, db
from app.storage import StorageError, get_storage_adapter


@pytest.fixture()
def client(tmp_path):
    clear_rate_limits()
    db_file = tmp_path / "test_futurebox.db"
    upload_dir = tmp_path / "private_uploads"
    app = create_app(
        {
            "TESTING": True,
            "SQLALCHEMY_DATABASE_URI": f"sqlite:///{db_file.as_posix()}",
            "LOCAL_STORAGE_DIR": str(upload_dir),
            "SECRET_KEY": "test-secret-key",
            "JWT_SECRET_KEY": "test-jwt-secret",
            "STORAGE_PROVIDER": "local",
            "MAX_CONTENT_LENGTH": 1024 * 1024,  # 1 MB for tests
            "MAX_UPLOAD_SIZE_MB": 1,
        }
    )
    with app.test_client() as test_client:
        yield test_client, app, upload_dir


def _register_and_login(test_client, name="Alice", email="alice@example.com", password="Password123!"):
    resp = test_client.post(
        "/api/auth/register",
        json={"display_name": name, "email": email, "password": password},
    )
    assert resp.status_code == 201
    data = resp.get_json()
    return data["token"], data["user"]


def _auth_header(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def test_health_and_system_info(client):
    test_client, _, _ = client
    res = test_client.get("/api/health")
    assert res.status_code == 200
    assert res.get_json()["status"] == "ok"

    info = test_client.get("/api/system/info")
    assert info.status_code == 200
    payload = info.get_json()
    assert payload["storage_provider"] == "local"
    assert payload["database_engine"] == "SQLite"


def test_auth_flow_and_validation(client):
    test_client, _, _ = client
    token, user = _register_and_login(test_client)
    assert user["email"] == "alice@example.com"

    # Duplicate registration rejected
    dup = test_client.post(
        "/api/auth/register",
        json={"display_name": "Alice2", "email": "alice@example.com", "password": "Password123!"},
    )
    assert dup.status_code == 409

    # Wrong password rejected
    bad_login = test_client.post(
        "/api/auth/login",
        json={"email": "alice@example.com", "password": "WrongPassword"},
    )
    assert bad_login.status_code == 401

    # Valid login
    good_login = test_client.post(
        "/api/auth/login",
        json={"email": "alice@example.com", "password": "Password123!"},
    )
    assert good_login.status_code == 200
    assert "token" in good_login.get_json()

    # Protected /me endpoint
    me = test_client.get("/api/auth/me", headers=_auth_header(token))
    assert me.status_code == 200
    assert me.get_json()["user"]["email"] == "alice@example.com"


def test_reject_past_unlock_date(client):
    test_client, _, _ = client
    token, _ = _register_and_login(test_client)
    past = (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()

    res = test_client.post(
        "/api/capsules",
        headers=_auth_header(token),
        json={
            "title": "Past Capsule",
            "message": "Should fail",
            "category": "Personal",
            "unlock_at": past,
        },
    )
    assert res.status_code == 400
    assert "future" in res.get_json()["error"].lower()


def test_locked_capsule_hides_private_content_and_blocks_attachment(client):
    test_client, _, _ = client
    token, _ = _register_and_login(test_client)
    future = (datetime.now(timezone.utc) + timedelta(days=5)).isoformat()

    res = test_client.post(
        "/api/capsules",
        headers=_auth_header(token),
        data={
            "title": "Secret Future Letter",
            "message": "TOP_SECRET_MESSAGE_CONTENT",
            "category": "Future Goals",
            "unlock_at": future,
            "attachment": (io.BytesIO(b"fake-png-bytes"), "memory.png", "image/png"),
        },
        content_type="multipart/form-data",
    )
    assert res.status_code == 201
    cap = res.get_json()["capsule"]
    assert cap["is_locked"] is True
    assert cap["status"] == "locked"
    assert cap["has_attachment"] is True
    assert "message" not in cap
    assert "attachment_name" not in cap

    # List endpoint must not leak message
    list_res = test_client.get("/api/capsules", headers=_auth_header(token))
    assert list_res.status_code == 200
    listed = list_res.get_json()["capsules"][0]
    assert "message" not in listed

    # Detail endpoint must not leak message
    detail_res = test_client.get(f"/api/capsules/{cap['id']}", headers=_auth_header(token))
    assert detail_res.status_code == 200
    assert "message" not in detail_res.get_json()["capsule"]

    # Direct attachment access must return 403 while locked
    att_res = test_client.get(
        f"/api/capsules/{cap['id']}/attachment", headers=_auth_header(token)
    )
    assert att_res.status_code == 403


def test_ownership_enforcement_across_users(client):
    test_client, _, _ = client
    token_a, _ = _register_and_login(test_client, "Alice", "alice@example.com")
    token_b, _ = _register_and_login(test_client, "Bob", "bob@example.com")

    future = (datetime.now(timezone.utc) + timedelta(days=2)).isoformat()
    create_res = test_client.post(
        "/api/capsules",
        headers=_auth_header(token_a),
        json={
            "title": "Alice Private",
            "message": "Only for Alice",
            "category": "Personal",
            "unlock_at": future,
        },
    )
    cap_id = create_res.get_json()["capsule"]["id"]

    # Bob cannot read, download, or delete Alice's capsule
    assert (
        test_client.get(f"/api/capsules/{cap_id}", headers=_auth_header(token_b)).status_code
        == 403
    )
    assert (
        test_client.get(
            f"/api/capsules/{cap_id}/attachment", headers=_auth_header(token_b)
        ).status_code
        == 403
    )
    assert (
        test_client.delete(
            f"/api/capsules/{cap_id}", headers=_auth_header(token_b)
        ).status_code
        == 403
    )


def test_unlock_at_server_time_and_delete(client):
    test_client, app, upload_dir = client
    token, _ = _register_and_login(test_client)
    future = (datetime.now(timezone.utc) + timedelta(minutes=10)).isoformat()

    res = test_client.post(
        "/api/capsules",
        headers=_auth_header(token),
        data={
            "title": "Timed Unlock",
            "message": "Unlocked at last!",
            "category": "College Memories",
            "unlock_at": future,
            "attachment": (io.BytesIO(b"hello-capsule"), "note.txt", "text/plain"),
        },
        content_type="multipart/form-data",
    )
    assert res.status_code == 201
    cap_id = res.get_json()["capsule"]["id"]

    # Simulate server time passing unlock_at in DB
    with app.app_context():
        cap_obj = Capsule.query.filter_by(id=cap_id).first()
        cap_obj.unlock_at = datetime.now(timezone.utc) - timedelta(seconds=5)
        db.session.commit()

    # Now detail returns message and attachment metadata
    detail = test_client.get(f"/api/capsules/{cap_id}", headers=_auth_header(token))
    assert detail.status_code == 200
    cap_data = detail.get_json()["capsule"]
    assert cap_data["is_locked"] is False
    assert cap_data["status"] == "unlocked"
    assert cap_data["message"] == "Unlocked at last!"
    assert cap_data["attachment_name"] == "note.txt"

    # Attachment download succeeds
    att = test_client.get(
        f"/api/capsules/{cap_id}/attachment", headers=_auth_header(token)
    )
    assert att.status_code == 200
    assert att.data == b"hello-capsule"
    att.close()

    # Dashboard stats reflect 1 unlocked, 0 locked
    stats = test_client.get("/api/dashboard/stats", headers=_auth_header(token))
    assert stats.status_code == 200
    assert stats.get_json()["stats"] == {"total": 1, "locked": 0, "unlocked": 1}

    # Delete capsule cleans up DB and local private file
    assert len(list(upload_dir.iterdir())) == 1
    del_res = test_client.delete(
        f"/api/capsules/{cap_id}", headers=_auth_header(token)
    )
    assert del_res.status_code == 200
    assert len(list(upload_dir.iterdir())) == 0


def test_profile_and_password_update(client):
    test_client, _, _ = client
    token, _ = _register_and_login(test_client)

    upd = test_client.put(
        "/api/profile",
        headers=_auth_header(token),
        json={"display_name": "Alice Updated", "preferences": {"compact_view": True}},
    )
    assert upd.status_code == 200
    assert upd.get_json()["user"]["display_name"] == "Alice Updated"
    assert upd.get_json()["user"]["preferences"]["compact_view"] is True

    pw = test_client.put(
        "/api/profile/password",
        headers=_auth_header(token),
        json={"current_password": "Password123!", "new_password": "NewPassword456!"},
    )
    assert pw.status_code == 200

    login_new = test_client.post(
        "/api/auth/login",
        json={"email": "alice@example.com", "password": "NewPassword456!"},
    )
    assert login_new.status_code == 200


def test_cloud_storage_does_not_silently_fallback():
    with pytest.raises(StorageError):
        get_storage_adapter(
            {
                "STORAGE_PROVIDER": "s3",
                "AWS_S3_BUCKET": "",
                "AWS_REGION": "",
                "LOCAL_STORAGE_DIR": "/tmp",
            }
        )
    with pytest.raises(StorageError):
        get_storage_adapter(
            {
                "STORAGE_PROVIDER": "supabase",
                "SUPABASE_URL": "",
                "SUPABASE_SERVICE_ROLE_KEY": "",
                "SUPABASE_STORAGE_BUCKET": "",
                "LOCAL_STORAGE_DIR": "/tmp",
            }
        )


def test_postgres_url_normalization_and_ssl():
    default_db = Path("/tmp/futurebox.db")
    assert normalize_database_url("", default_db) == "sqlite:////tmp/futurebox.db"

    pooler_url = "postgres://postgres.proj:pw@aws-0-ap-south-1.pooler.supabase.com:5432/postgres"
    normalized = normalize_database_url(pooler_url, default_db)
    assert normalized.startswith("postgresql+psycopg://")
    assert "sslmode=require" in normalized

    explicit_ssl = "postgresql://user:pw@db.example.com:5432/app?sslmode=verify-full"
    normalized_explicit = normalize_database_url(explicit_ssl, default_db)
    assert normalized_explicit.startswith("postgresql+psycopg://")
    assert normalized_explicit.endswith("sslmode=verify-full")
