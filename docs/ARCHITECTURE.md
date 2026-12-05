# FutureBox System Architecture

## 1. High-Level Architecture

FutureBox follows a clean **Client–Server 3-Tier Cloud Architecture** with a pluggable storage adapter layer so the exact same codebase runs locally during development and in the cloud (AWS EC2 + S3 or Render + Supabase) in production.

```mermaid
flowchart LR
    User["User Browser (React + TypeScript SPA)"] -->|HTTPS / REST + JWT| Proxy["Nginx Reverse Proxy / Gunicorn"]
    Proxy --> Flask["Flask REST API + UTC Lock Guard"]
    Flask -->|SQLAlchemy ORM| DB["SQLite (Local) / PostgreSQL (Cloud)"]
    Flask -->|StorageAdapter| Local["Local Private Dir (local)"]
    Flask -->|Boto3 + IAM Role| S3["AWS S3 Private Bucket (s3)"]
    Flask -->|Service Role REST| Supa["Supabase Private Storage (supabase)"]
```

---

## 2. Time-Capsule Unlocking Sequence

Unlocking is enforced **strictly on the backend** using UTC server time (`datetime.now(timezone.utc)`). No background cron job is required for basic unlocking, and changing the user's browser clock has zero effect.

```mermaid
sequenceDiagram
    participant C as React Client
    participant API as Flask API
    participant DB as Database (UTC)
    participant ST as Storage Adapter

    C->>API: GET /api/capsules/:id (Bearer JWT)
    API->>DB: Fetch Capsule by id & verify user_id == current_user.id
    API->>API: Compare server UTC now vs capsule.unlock_at
    alt now < unlock_at (Locked)
        API-->>C: 200 OK { status: "locked", time_remaining_seconds, NO message/attachment }
    else now >= unlock_at (Unlocked)
        API-->>C: 200 OK { status: "unlocked", message, attachment_name }
        C->>API: GET /api/capsules/:id/attachment
        API->>ST: Stream local file OR generate 120s presigned URL
        ST-->>C: Private file content
    end
```

---

## 3. Storage Abstraction Layer

Located in `backend/app/storage/`:
- `base.py`: Defines the `StorageAdapter` interface (`save`, `get_download_response`, `delete`).
- `local_storage.py`: Saves files with UUID filenames in `backend/private_uploads/` (outside any static web root) with `os.path.realpath` path-traversal checks.
- `s3_storage.py`: Uses `boto3.client("s3")` with `AES256` server-side encryption and 120-second presigned URLs. Relies on EC2 IAM Roles or standard AWS credentials.
- `supabase_storage.py`: Uses Supabase Storage REST API with backend-only `SUPABASE_SERVICE_ROLE_KEY` and generates 120-second signed URLs.
- `factory.py`: Selects the adapter from `STORAGE_PROVIDER` and raises `StorageError` if misconfigured (no silent fallback to local storage).
