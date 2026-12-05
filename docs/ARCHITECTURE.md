# FutureBox Technical & Cloud Architecture

## 1. End-to-End Cloud Architecture

FutureBox uses a single-service deployment on **Render** backed by **Supabase PostgreSQL** and **Supabase Storage**, with **GitHub** serving as the source repository for Blueprint builds.

```mermaid
flowchart TB
    Dev["Developer Push"] -->|git push main| GH["GitHub Repository<br/>(rahulbicky/FutureBox)"]
    GH -->|Auto / Blueprint Build| RenderBuild["Render Build<br/>1. npm run build (React dist)<br/>2. pip install (Python 3.12.8)"]
    RenderBuild --> RenderWeb

    User["User Browser<br/>(React 18 + TypeScript SPA)"] -->|HTTPS + Bearer JWT| RenderWeb
    subgraph RenderWeb["Render Web Service (Gunicorn + Flask)"]
        Gunicorn["Gunicorn WSGI Workers"] --> Flask["Flask REST API + Static SPA"]
    end

    Flask -->|SQLAlchemy + psycopg + SSL| SupaDB["Supabase PostgreSQL<br/>(Session Pooler)"]
    Flask -->|Service Role REST API| SupaStore["Supabase Private Storage<br/>(120s Signed URLs)"]
    Flask -.->|Local Dev Mode| Local["SQLite + backend/private_uploads/"]
    Flask -.->|Optional AWS Mode| S3["AWS S3 Private Bucket (Boto3)"]
```

### Component Interaction
- **GitHub:** Hosts the source code (`render.yaml`, `.python-version`, `backend/`, `frontend/`). Pushing to `main` triggers Render builds.
- **Render:** Builds the React SPA into `frontend/dist`, installs Python `3.12.8` dependencies, and runs Gunicorn (`run:app`).
- **Gunicorn + Flask:** Gunicorn manages worker processes; Flask serves both `/api/*` REST endpoints and the static React SPA.
- **React Frontend:** Renders the UI, attaches `Authorization: Bearer <token>` headers, and runs countdowns synchronized to `server_time`.
- **Supabase PostgreSQL:** Stores `users` and `capsules` metadata over SSL (`sslmode=require`) via Supabase's Session Pooler.
- **Supabase Storage:** Stores uploaded attachments privately and serves 120-second signed URLs after backend unlock verification. *(Note: Production Storage upload and live production time-lock verification remain pending.)*

---

## 2. Database Schema

Defined in `backend/app/models/user.py` and `backend/app/models/capsule.py` using Flask-SQLAlchemy:

```mermaid
erDiagram
    USERS ||--o{ CAPSULES : owns
    USERS {
        string id PK "UUID (36)"
        string display_name "Not Null (80)"
        string email UK "Indexed, Not Null (255)"
        string password_hash "Werkzeug Hash (255)"
        text preferences_json "JSON preferences"
        datetime created_at "UTC Timestamp"
    }
    CAPSULES {
        string id PK "UUID (36)"
        string user_id FK "Indexed -> users.id"
        string title "Not Null (120)"
        text message "Not Null"
        string category "Default: Personal (40)"
        string attachment_key "Nullable Storage Key (255)"
        string attachment_name "Nullable Filename (255)"
        string attachment_mime "Nullable MIME Type (100)"
        integer attachment_size "Nullable Size in Bytes"
        boolean is_private "Default: True"
        datetime created_at "UTC Timestamp"
        datetime unlock_at "Indexed UTC Timestamp"
    }
```

---

## 3. Authentication Flow

1. **Registration (`POST /api/auth/register`):** Validates display name, email format, and password strength (min 8 chars). Hashes password with `Werkzeug` (`generate_password_hash`), creates `User`, and returns an HS256 JWT (`JWT_EXPIRATION_HOURS=24`).
2. **Login (`POST /api/auth/login`):** Rate-limited (`20` requests / `60s` per IP). Verifies password hash and returns a signed JWT.
3. **Protected Requests (`@require_auth`):** Extracts `Authorization: Bearer <token>`, decodes HS256 JWT, loads `User`, and binds `g.current_user`.

---

## 4. Time-Lock Mechanism

Unlocking is computed dynamically at request time using server UTC time—no background cron job is required:

1. On creation (`POST /api/capsules`), `unlock_at` is parsed to UTC and rejected with `400` if `unlock_at <= datetime.now(timezone.utc)`.
2. On read (`GET /api/capsules` or `GET /api/capsules/:id`), `Capsule.to_dict()` checks `now >= unlock_at`.
3. **While Locked:** `message`, `attachment_name`, `attachment_mime`, and `attachment_size` are omitted from JSON responses, and `GET /api/capsules/:id/attachment` returns `403 Forbidden`.
4. **Once Unlocked:** Full capsule content is returned and attachment streaming or a 120-second signed URL is permitted for the owner.

---

## 5. Storage Architecture

`backend/app/storage/factory.py` selects one of three `StorageAdapter` implementations via `STORAGE_PROVIDER` (raising `StorageError` if misconfigured—never silently falling back):

| Provider | Adapter | Storage Location | Download Mechanism |
| :--- | :--- | :--- | :--- |
| `local` | `LocalStorageAdapter` | `backend/private_uploads/` | Flask `send_file()` with `realpath` traversal guard |
| `supabase` | `SupabaseStorageAdapter` | Private Supabase bucket | 120-second signed URL via Supabase REST API |
| `s3` | `S3StorageAdapter` | Private AWS S3 bucket (`AES256`) | 120-second presigned URL via `boto3` |

---

## 6. Cloud Deployment Workflow

1. Code is pushed to `github.com/rahulbicky/FutureBox` (`main` branch).
2. Render reads `render.yaml` and `.python-version` (`3.12.8`).
3. Render builds `frontend/dist` (`npm run build`) and installs `backend/requirements.txt` (including `psycopg[binary]==3.2.4`).
4. Gunicorn starts `run:app`, which runs `db.create_all()` idempotently against Supabase PostgreSQL and serves `/api/*` + the React SPA.

For endpoint details, see [API_DOCUMENTATION.md](API_DOCUMENTATION.md).
