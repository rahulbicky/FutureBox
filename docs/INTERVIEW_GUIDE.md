# FutureBox Interview Preparation Guide

## 1. FutureBox in Simple Language

**FutureBox** is a cloud-based digital time capsule web application. Users write letters or goals, attach a photo or document, and pick a future date and time to unlock them. Until the server's UTC clock reaches that unlock time, the backend refuses to return the private message or file—so changing the browser clock or inspecting network traffic cannot unlock a sealed capsule early.

---

## 2. Key Architectural Decisions

- **Single-Service Production Deployment:** Flask serves both the `/api/*` REST endpoints and the built React (`frontend/dist`) static bundle under Gunicorn on Render, eliminating CORS complexity and extra hosting costs.
- **Request-Time UTC Evaluation (No Cron Jobs):** Instead of running a background scheduler to flip an `is_unlocked` flag, FutureBox stores `unlock_at` in UTC and evaluates `datetime.now(timezone.utc) >= unlock_at` on every API request. This is stateless, reliable across restarts, and impossible to desync.
- **Pluggable `StorageAdapter` Pattern:** `LocalStorageAdapter`, `SupabaseStorageAdapter`, and `S3StorageAdapter` share one interface (`save`, `get_download_response`, `delete`). Switching providers requires only changing `STORAGE_PROVIDER` in `.env`, with explicit `StorageError` failures instead of silent fallback to ephemeral disk.
- **Real Deployment Challenge Solved:** Render defaulted to Python `3.14.10`, where `psycopg2-binary==2.9.10` failed with `ModuleNotFoundError: No module named 'psycopg'`. Pinning Python `3.12.8` (`.python-version` + `render.yaml`), switching to `psycopg[binary]==3.2.4`, normalizing PostgreSQL URLs to `postgresql+psycopg://`, and enabling `sslmode=require` + `pool_pre_ping` for Supabase's Session Pooler resolved the deployment issue.
- **Honest Verification Status:** Local backend tests (`9/9` pytest cases) and frontend production builds pass; live production Storage uploads and production time-lock verification on Render remain pending.

---

## 3. 25 Project-Specific Interview Questions & Answers

1. **What problem does FutureBox solve?**  
   Standard cloud drives don't enforce time-based access restrictions, and frontend-only timers can be bypassed by changing the system clock. FutureBox enforces temporal access control on the backend using UTC server time.
2. **How do you prevent users from peeking at locked capsules via DevTools or Postman?**  
   `Capsule.to_dict()` checks `now >= unlock_at` on the server. When locked, `message`, `attachment_name`, `attachment_mime`, and `attachment_size` are omitted from the JSON response, and `/api/capsules/:id/attachment` returns `403 Forbidden`.
3. **Why store timestamps in UTC instead of local time?**  
   Servers and users may be in different timezones, and daylight-saving shifts can cause bugs. Storing UTC in the database and converting to local time in React (`Intl` / `toLocaleString`) guarantees consistent behavior.
4. **Why didn't you use a cron job or Celery worker to unlock capsules?**  
   Evaluating `now >= unlock_at` at request time is stateless, requires no extra worker infrastructure, and never misses an unlock if a server sleeps on a free tier.
5. **How does the frontend countdown know when to unlock without a manual refresh?**  
   `CountdownTimer` syncs with the backend's `server_time` offset and triggers `onReachZero` once at `00:00:00:00`, which re-queries `GET /api/capsules/:id` from the server to reveal the unlocked content.
6. **How is authentication implemented?**  
   Passwords are salted and hashed with `Werkzeug`. Login/registration return an HS256 JWT (`JWT_EXPIRATION_HOURS=24`) sent in the `Authorization: Bearer` header and verified by `@require_auth`.
7. **How do you prevent one user from accessing another user's capsule?**  
   Every capsule has a `user_id` foreign key. All single-capsule endpoints verify `capsule.user_id == g.current_user.id` and return `403 Forbidden` on mismatch.
8. **How do you protect against brute-force login attempts?**  
   `backend/app/middleware/rate_limit.py` applies an in-memory sliding-window rate limiter (`20` requests / `60s` per IP on `/login`, `15` / `60s` on `/register`).
9. **Why is `backend/private_uploads/` kept outside Flask's static folder?**  
   Files in a static folder are directly downloadable by URL without authentication or unlock checks. Keeping uploads private forces every download through the authenticated, unlock-checked `/attachment` endpoint.
10. **How do you prevent path traversal in local file storage?**  
    `LocalStorageAdapter` generates random UUID keys, sanitizes filenames with `secure_filename`, and verifies `self.base_dir in candidate.resolve().parents`.
11. **Why not store uploaded files on Render's local disk in production?**  
    Render's free-tier filesystem is ephemeral and resets on redeploys or restarts. Supabase Storage provides persistent private object storage.
12. **How does `SupabaseStorageAdapter` keep files private?**  
    It uploads to a private bucket using `SUPABASE_SERVICE_ROLE_KEY` on the backend only and issues 120-second signed URLs only after ownership and unlock checks pass.
13. **What happens if `STORAGE_PROVIDER=supabase` is misconfigured?**  
    `get_storage_adapter()` raises `StorageError` and returns a `500` error rather than silently falling back to local storage, preventing hidden data loss.
14. **Why did you switch from `psycopg2-binary` to `psycopg[binary]`?**  
    `psycopg[binary]` (v3) works cleanly with SQLAlchemy 2.x's `postgresql+psycopg://` dialect and has modern Python 3.12 wheels, resolving `No module named 'psycopg'` on Render.
15. **Why did you pin Python `3.12.8`?**  
    Render defaulted to Python `3.14.10`, where binary database wheels were not yet available. Pinning `3.12.8` in `.python-version` and `render.yaml` ensures reproducible builds.
16. **Why does `normalize_database_url()` append `sslmode=require`?**  
    Supabase's PostgreSQL Session Pooler requires TLS/SSL connections for remote clients. Appending `sslmode=require` automatically prevents connection failures when `DATABASE_URL` omits it.
17. **What are `pool_pre_ping` and `pool_recycle` used for?**  
    They test and recycle pooled PostgreSQL connections every 300 seconds so idle connections closed by Supabase's pooler don't cause stale-connection errors.
18. **Why use `db.create_all()` at startup?**  
    It idempotently creates missing tables in SQLite or PostgreSQL on first boot without dropping or modifying existing user or capsule data.
19. **How does the app handle file upload validation?**  
    Both frontend and backend validate allowed extensions/MIME types (`JPG`, `PNG`, `WEBP`, `GIF`, `PDF`, `TXT`) and enforce a `5 MB` limit (`MAX_CONTENT_LENGTH`).
20. **Why is Gunicorn used instead of Flask's built-in server?**  
    Flask's dev server is single-threaded and not hardened for production traffic. Gunicorn runs multiple WSGI worker processes (`--workers 2 --timeout 120`).
21. **How does the notification bell work without WebSockets?**  
    `DashboardLayout` queries `/api/capsules?status=unlocked`, compares against seen capsule IDs stored per user in `localStorage`, and displays an unread badge and dropdown list.
22. **Are capsule messages encrypted in the database?**  
    No—and the documentation states this honestly. Messages are protected by server-side authentication, ownership checks, and UTC unlock guards; client-side envelope encryption is listed as a future enhancement.
23. **How would you scale FutureBox for higher traffic?**  
    Move rate limiting from in-memory to Redis, scale Gunicorn workers/instances horizontally (since JWT and UTC unlock checks are stateless), and add database read replicas or connection pooling.
24. **How does the AWS S3 adapter differ from Supabase Storage?**  
    `S3StorageAdapter` uses `boto3` with EC2 IAM Role credentials and `AES256` server-side encryption, generating 120-second S3 presigned URLs.
25. **What has been tested so far vs. what is pending?**  
    All 9 backend `pytest` tests and the `tsc -b && vite build` frontend bundle pass locally in SQLite/local-storage mode; live production Storage upload and time-lock verification on Render remain pending.
