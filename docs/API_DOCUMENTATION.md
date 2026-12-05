# FutureBox REST API Documentation

Base URL: `/api`  
Authentication: `Authorization: Bearer <JWT_TOKEN>`

---

## 1. Authentication

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user (`display_name`, `email`, `password`). Returns JWT + user. |
| `POST` | `/api/auth/login` | Public | Authenticate user (`email`, `password`). Returns JWT + user. |
| `POST` | `/api/auth/logout` | Required | Stateless logout acknowledgement. |
| `GET` | `/api/auth/me` | Required | Return currently authenticated user profile. |

---

## 2. Capsules

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/capsules` | Required | List user's capsules. Supports `search`, `category`, `status` (`all`/`locked`/`unlocked`), `sort`. |
| `POST` | `/api/capsules` | Required | Create & seal a capsule (`multipart/form-data` or JSON). Validates future `unlock_at`. |
| `GET` | `/api/capsules/:id` | Required | Get capsule details. Omits `message` and `attachment_name` if locked. |
| `DELETE` | `/api/capsules/:id` | Required | Delete capsule and its stored attachment (owner only). |
| `GET` | `/api/capsules/:id/attachment` | Required | Stream file (local) or return 120s `signed_url` (S3/Supabase). Returns `403` if locked or not owner. |

---

## 3. Dashboard & Profile

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/dashboard/stats` | Required | Returns `{ stats: { total, locked, unlocked }, upcoming_unlock, recent_capsules }`. |
| `GET` | `/api/profile` | Required | Get current user profile and preferences. |
| `PUT` | `/api/profile` | Required | Update `display_name` and `preferences`. |
| `PUT` | `/api/profile/password` | Required | Change password (`current_password`, `new_password`). |

---

## 4. System

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check returning `{ status: "ok", server_time }`. |
| `GET` | `/api/system/info` | Public | Returns active `environment`, `storage_provider`, `database_engine`, and `max_upload_size_mb`. |
