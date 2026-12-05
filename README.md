<div align="center">

<img src="docs/assets/banner.svg" alt="FutureBox — Cloud-Based Digital Time Capsule" width="100%" />

<br />

### **Preserve today. Unlock tomorrow.**

*A cloud-based digital time capsule platform that seals personal letters, goals, and attachments until a chosen future UTC timestamp.*

<br />

[![Live Demo](https://img.shields.io/badge/Live_Demo-futurebox.onrender.com-22D3EE?style=for-the-badge&logo=render&logoColor=080F24)](https://futurebox.onrender.com)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=080F24)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.1-8B5CF6?style=for-the-badge&logo=flask&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-3ECF8E?style=for-the-badge&logo=postgresql&logoColor=white)
![Local Tests](https://img.shields.io/badge/Local_Tests-9%2F9_Passing-34D399?style=for-the-badge&logo=pytest&logoColor=080F24)

<p>
  <a href="https://futurebox.onrender.com">Live Demo</a> •
  <a href="#-project-overview--problem-statement">Overview</a> •
  <a href="#-application-screenshots">Screenshots</a> •
  <a href="#-cloud-architecture">Architecture</a> •
  <a href="#-render--supabase-postgresql-integration">Render &amp; Supabase</a> •
  <a href="#-local-installation">Local Setup</a>
</p>

</div>

---

## 📋 Table of Contents

1. [Project Overview & Problem Statement](#-project-overview--problem-statement)
2. [Live Demo](#-live-demo)
3. [Key Features & Functionality](#-key-features--functionality)
4. [Application Screenshots](#-application-screenshots)
5. [Technology Stack](#-technology-stack)
6. [Cloud Architecture](#-cloud-architecture)
7. [Render & Supabase PostgreSQL Integration](#-render--supabase-postgresql-integration)
8. [Supabase Storage Integration](#-supabase-storage-integration)
9. [Authentication & Time-Lock Security Mechanism](#-authentication--time-lock-security-mechanism)
10. [Project Folder Structure](#-project-folder-structure)
11. [Local Installation](#-local-installation)
12. [Environment Variable Configuration](#-environment-variable-configuration)
13. [Future Enhancements](#-future-enhancements)

---

## 🌟 Project Overview & Problem Statement

### The Problem
Digital memories—letters, milestones, photos, and personal goals—are typically scattered across folders or cloud drives with no temporal access control. Standard cloud storage cannot enforce a "do not open until this future date" rule, and client-side countdown apps are easily bypassed by changing the browser or system clock.

### The Solution
**FutureBox** is a full-stack digital time capsule application that enforces **server-side UTC time-locking**. Users compose messages, attach photos or documents, and seal them with a future unlock timestamp. While locked, the Flask backend omits private message bodies and blocks attachment downloads—ensuring sealed content cannot be accessed early via UI inspection or client clock manipulation.

---

## 🌐 Live Demo

- **Web Application:** [https://futurebox.onrender.com](https://futurebox.onrender.com)
- **Health Endpoint:** `https://futurebox.onrender.com/api/health`

> *Note: Hosted on Render's free tier; initial requests after inactivity may experience a cold-start delay. Production Supabase Storage uploads and live production time-lock behavior have not yet been formally verified in an end-to-end production test suite.*

---

## ✨ Key Features & Functionality

- **JWT Authentication & Account Management:** Register, log in, log out, update display name & preferences, and change passwords with `Werkzeug` salted password hashing.
- **Dashboard & Analytics:** Overview cards for Total, Locked, and Unlocked capsules, upcoming unlock highlight, search, status filtering, and loading skeletons.
- **12-Hour AM/PM Capsule Scheduler:** Date and 12-hour (`AM`/`PM`) time picker with local timezone display, plus quick-unlock presets (`2 minutes`, `5 minutes`, `1 hour`, `1 day`).
- **Live Synchronized Countdowns:** Real-time `Days : Hrs : Min : Sec` timers synchronized with backend `server_time` that automatically re-query the server when reaching zero.
- **Private File Attachments:** Drag-and-drop upload for `JPG`, `JPEG`, `PNG`, `WEBP`, `GIF`, `PDF`, and `TXT` files (up to `5 MB`) with image preview before sealing.
- **Unlocked Capsule Notifications:** Header notification bell showing unread unlocked capsules with one-click navigation and mark-as-read state.
- **Pluggable Storage Layer:** Configurable `local`, `supabase`, and `s3` (AWS S3 via `boto3`) storage adapters behind a unified `StorageAdapter` interface.

---

## 🖼️ Application Screenshots

Captured from the local application at `1440×900` using non-sensitive demo data:

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Landing Page</strong><br />
      <img src="docs/screenshots/01-landing-page.png" alt="FutureBox Landing Page" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>Login Page</strong><br />
      <img src="docs/screenshots/02-login-page.png" alt="FutureBox Login Page" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Dashboard</strong><br />
      <img src="docs/screenshots/03-dashboard.png" alt="FutureBox Dashboard" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>Create Capsule</strong><br />
      <img src="docs/screenshots/04-create-capsule.png" alt="FutureBox Create Capsule" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>My Capsules Vault</strong><br />
      <img src="docs/screenshots/05-my-capsules.png" alt="FutureBox My Capsules" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>Locked Capsule View</strong><br />
      <img src="docs/screenshots/06-locked-capsule.png" alt="FutureBox Locked Capsule" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Unlocked Capsule View</strong><br />
      <img src="docs/screenshots/07-unlocked-capsule.png" alt="FutureBox Unlocked Capsule" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>Settings &amp; Active Storage Mode</strong><br />
      <img src="docs/screenshots/08-settings.png" alt="FutureBox Settings" width="100%" />
    </td>
  </tr>
</table>

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite 6, Tailwind CSS 3.4, Framer Motion, React Router v7, Axios, Lucide React |
| **Backend** | Python 3.12 (`3.12.8` pinned via `.python-version`), Flask 3.1, Flask-SQLAlchemy, Flask-CORS, PyJWT, Werkzeug, Gunicorn |
| **Database** | SQLite (local development) • PostgreSQL via `psycopg[binary]` (`3.2.4`) on Supabase (production) |
| **Object Storage** | Local Private Directory (default) • Supabase Storage (`STORAGE_PROVIDER=supabase`) • AWS S3 via `boto3` (`STORAGE_PROVIDER=s3`) |
| **Testing** | Pytest (9 local backend tests covering auth, ownership, UTC locking, and DB URL normalization) |

---

## 🏗️ Cloud Architecture

FutureBox uses a single-service deployment on **Render** where Gunicorn runs the Flask API and serves the built React SPA (`frontend/dist`), backed by **Supabase PostgreSQL** and **Supabase Storage**, with **GitHub** driving Blueprint deployments:

```mermaid
flowchart TB
    Dev["Developer"] -->|git push main| GH["GitHub Repository"]
    GH -->|Render Blueprint Build| Render["Render Web Service<br/>(Gunicorn + Flask API + React dist)"]
    User["User Browser<br/>(React + TypeScript SPA)"] -->|HTTPS + Bearer JWT| Render
    Render -->|SQLAlchemy + psycopg + SSL| SupaDB["Supabase PostgreSQL<br/>(Session Pooler)"]
    Render -->|Service Role REST API| SupaStore["Supabase Private Storage<br/>(Signed Download URLs)"]
    Render -.->|Local Dev Mode| Local["SQLite + Private Local Dir"]
    Render -.->|Optional AWS Mode| AWS["AWS S3 Private Bucket (Boto3)"]
```

- **GitHub → Render:** Pushing to `main` triggers Render to build `frontend/dist`, install Python `3.12.8` dependencies, and launch Gunicorn.
- **React → Flask/Gunicorn:** The SPA communicates with `/api/*` over HTTPS using JWT bearer tokens.
- **Flask → Supabase PostgreSQL & Storage:** Metadata persists in PostgreSQL over SSL, while attachments use private Supabase Storage signed URLs *(production Storage upload and time-lock verification remain pending)*.

---

## 🚀 Render & Supabase PostgreSQL Integration

- **Blueprint (`render.yaml`):** Builds the React frontend (`npm install && npm run build`), installs Python dependencies (`pip install -r requirements.txt`), and starts Gunicorn (`gunicorn --bind 0.0.0.0:$PORT --workers 2 --timeout 120 run:app`).
- **Python 3.12 Runtime:** `.python-version` and `PYTHON_VERSION=3.12.8` pin Python 3.12 for compatibility with `psycopg[binary]==3.2.4` and SQLAlchemy 2.x.
- **Connection URL Normalization & SSL:** `normalize_database_url()` in `backend/app/config.py` rewrites `postgres://`, `postgresql://`, and `postgresql+psycopg2://` to `postgresql+psycopg://` and automatically appends `sslmode=require` for remote PostgreSQL hosts (such as Supabase's IPv4-compatible Session Pooler) while enabling `pool_pre_ping: True` and `pool_recycle: 300`.
- **Safe Table Initialization:** `db.create_all()` runs at app startup to create missing tables without dropping or overwriting existing records.

---

## 🗄️ Supabase Storage Integration

Implemented in `backend/app/storage/supabase_storage.py`:
- **Private Bucket:** Files are uploaded to a private Supabase Storage bucket (`SUPABASE_STORAGE_BUCKET`) using `SUPABASE_SERVICE_ROLE_KEY` exclusively on the backend—never exposed to the frontend.
- **UUID Object Keys:** Uploaded files are stored under `capsules/<uuid><ext>` with `x-upsert: false`.
- **Short-Lived Signed URLs:** Only after verifying JWT authentication, capsule ownership, and server UTC unlock time does the backend request a 120-second signed URL (`/storage/v1/object/sign/...`) for download or preview.
- **No Silent Fallback:** If `STORAGE_PROVIDER=supabase` is set with missing or invalid credentials, `StorageError` is raised explicitly rather than falling back to Render's ephemeral local filesystem.

---

## 🔒 Authentication & Time-Lock Security Mechanism

1. **Password Hashing & JWT:** Passwords are hashed with `Werkzeug`; login and registration issue HS256 JWT tokens (`JWT_EXPIRATION_HOURS=24`) with sliding-window rate limiting on auth endpoints.
2. **Strict Ownership Checks:** `GET /api/capsules/:id`, `DELETE /api/capsules/:id`, and `GET /api/capsules/:id/attachment` verify `capsule.user_id == g.current_user.id` and return `403 Forbidden` otherwise.
3. **UTC Server-Side Lock Enforcement:**
   - Every capsule stores `created_at` and `unlock_at` in UTC.
   - `Capsule.to_dict()` compares `datetime.now(timezone.utc) >= capsule.unlock_at`.
   - While locked, `message`, `attachment_name`, `attachment_mime`, and `attachment_size` are omitted from API responses, and `/api/capsules/:id/attachment` returns `403 Forbidden`.
   - Local storage writes files to `backend/private_uploads/` (outside any static folder) with `os.path.realpath` containment checks.

---

## 📁 Project Folder Structure

```text
FutureBox/
├── backend/
│   ├── app/
│   │   ├── middleware/          # JWT auth & rate limiting
│   │   ├── models/              # User & Capsule SQLAlchemy models
│   │   ├── routes/              # auth, capsules, profile, system blueprints
│   │   ├── services/            # Development-only demo seeder
│   │   ├── storage/             # Local, Supabase, and AWS S3 adapters
│   │   ├── utils/               # Email, password, UTC, and file validators
│   │   ├── __init__.py          # App factory, CORS, security headers, SPA serving
│   │   └── config.py            # Environment config & PostgreSQL URL normalizer
│   ├── tests/test_futurebox.py  # Local pytest suite (9 tests)
│   ├── pytest.ini
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── components/          # CapsuleCard, CountdownTimer, SVG Illustrations
│   │   ├── context/             # AuthContext
│   │   ├── layouts/             # DashboardLayout (sidebar & notification bell)
│   │   ├── pages/               # Landing, Auth, Dashboard, Create, Vault, Detail, Settings, About
│   │   ├── services/api.ts
│   │   ├── types/index.ts
│   │   └── utils/time.ts
│   ├── package.json
│   └── vite.config.ts
├── docs/
│   ├── assets/banner.svg
│   ├── screenshots/             # 1440x900 application screenshots
│   └── *.md                     # Architecture, API, AWS, Render, Report, Viva docs
├── scripts/                     # setup_local.ps1, start_local.ps1, seed_demo.py
├── .env.example
├── .gitignore
├── .python-version
├── render.yaml
└── README.md
```

---

## 💻 Local Installation

### Prerequisites
- Python 3.11+ (3.12 recommended)
- Node.js 18+ and npm

### Setup & Run (Windows PowerShell)
1. **Clone & copy environment template:**
   ```powershell
   git clone https://github.com/rahulbicky/FutureBox.git
   cd FutureBox
   Copy-Item .env.example .env
   ```
2. **Install backend dependencies & optionally seed local demo data:**
   ```powershell
   python -m venv backend\.venv
   backend\.venv\Scripts\pip.exe install -r backend\requirements.txt
   backend\.venv\Scripts\python.exe scripts\seed_demo.py
   ```
3. **Build frontend & run local server:**
   ```powershell
   cd frontend
   npm install
   npm run build
   cd ..\backend
   .\.venv\Scripts\python.exe run.py
   ```
   Open `http://127.0.0.1:5000` (or run `.\scripts\start_local.ps1` for separate Vite HMR dev mode at `http://localhost:5173`).

4. **Run local backend tests:**
   ```powershell
   cd backend
   .\.venv\Scripts\pytest.exe -v
   ```

---

## ⚙️ Environment Variable Configuration

Use placeholders in `.env` (never commit real secrets):

```env
APP_ENV=development
FLASK_DEBUG=true
STORAGE_PROVIDER=local

# Local SQLite (default) or Supabase PostgreSQL Session Pooler URI:
DATABASE_URL=sqlite:///futurebox.db
# DATABASE_URL=postgresql://postgres.<project-ref>:<db-password>@<pooler-host>:5432/postgres

# Required in production:
SECRET_KEY=<your-random-secret-key>
JWT_SECRET_KEY=<your-random-jwt-secret>
JWT_EXPIRATION_HOURS=24

# Supabase Storage (when STORAGE_PROVIDER=supabase):
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<your-supabase-service-role-key>
SUPABASE_STORAGE_BUCKET=futurebox-capsules

# AWS S3 (when STORAGE_PROVIDER=s3):
AWS_REGION=<aws-region>
AWS_S3_BUCKET=<private-s3-bucket-name>
```

---

## 🔮 Future Enhancements

- End-to-end production integration testing for Supabase Storage uploads and timed unlocks on Render
- Optional client-side envelope encryption (Web Crypto API) before upload
- Email/push notifications when a capsule unlocks
- Multi-recipient shared capsules

---

## 📚 Documentation & Career Resources

- [System Architecture & Database Schema](docs/ARCHITECTURE.md)
- [REST API Documentation](docs/API_DOCUMENTATION.md)
- [Render + Supabase Deployment Guide](docs/RENDER_DEPLOYMENT.md)
- [AWS EC2 + S3 Deployment Guide](docs/AWS_DEPLOYMENT.md)
- [Interview Preparation Guide (25 Q&As)](docs/INTERVIEW_GUIDE.md)
- [Portfolio & Career Showcase](docs/PROJECT_SHOWCASE.md)
