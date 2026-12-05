<div align="center">

<img src="docs/assets/banner.svg" alt="FutureBox — Cloud-Based Digital Time Capsule" width="100%" />

<br />

### **Preserve today. Unlock tomorrow.**

*A cloud-ready digital time capsule platform that seals personal letters, goals, and attachments until a chosen future UTC timestamp.*

<br />

<!-- Implemented & Verified Stack Badges -->
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=080F24)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.1-8B5CF6?style=for-the-badge&logo=flask&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Local_DB-22D3EE?style=for-the-badge&logo=sqlite&logoColor=080F24)
![Backend Tests](https://img.shields.io/badge/Backend_Tests-8%2F8_Passing-34D399?style=for-the-badge&logo=pytest&logoColor=080F24)

<!-- Supported Cloud Deployment Platform Badges -->
![AWS EC2](https://img.shields.io/badge/AWS_EC2-Supported_Deploy-FF9900?style=flat-square&logo=amazonec2&logoColor=white)
![AWS S3](https://img.shields.io/badge/AWS_S3-Supported_Storage-569A31?style=flat-square&logo=amazons3&logoColor=white)
![Render](https://img.shields.io/badge/Render-Alt_Deploy-46E3B7?style=flat-square&logo=render&logoColor=080F24)
![Supabase](https://img.shields.io/badge/Supabase-Alt_DB_%26_Storage-3ECF8E?style=flat-square&logo=supabase&logoColor=080F24)

<p>
  <a href="#-project-overview">Overview</a> •
  <a href="#-application-preview">Screenshots</a> •
  <a href="#-system-architecture">Architecture</a> •
  <a href="#-aws-cloud-integration">AWS Support</a> •
  <a href="#-local-installation-guide">Installation</a> •
  <a href="#-api-overview">API</a> •
  <a href="#-testing-and-quality-assurance">Tests</a>
</p>

</div>

---

## 📋 Table of Contents

1. [Project Overview](#-project-overview)
2. [Application Preview](#-application-preview)
3. [Key Features](#-key-features)
4. [How FutureBox Works](#-how-futurebox-works)
5. [Technology Stack](#-technology-stack)
6. [System Architecture](#-system-architecture)
7. [AWS Cloud Integration](#-aws-cloud-integration)
8. [Alternative Cloud Deployment](#-alternative-cloud-deployment)
9. [Security and Privacy](#-security-and-privacy)
10. [Local Installation Guide](#-local-installation-guide)
11. [Environment Configuration](#-environment-configuration)
12. [API Overview](#-api-overview)
13. [Project Structure](#-project-structure)
14. [Testing and Quality Assurance](#-testing-and-quality-assurance)
15. [Future Enhancements](#-future-enhancements)
16. [Author](#-author)
17. [Acknowledgements](#-acknowledgements)

---

## 🌟 Project Overview

**FutureBox** is a full-stack cloud-based digital time capsule application designed for preserving personal letters, memories, photos, and future goals until a user-selected future date and time.

Unlike simple reminder apps, FutureBox enforces **server-side temporal access control**: once a capsule is sealed, its private message and attachment remain inaccessible on the backend until the server's trusted UTC clock reaches the scheduled unlock timestamp. Changing the browser clock or inspecting API responses before the unlock time will never reveal sealed content.

> **Runtime Transparency:** By default, FutureBox runs 100% locally with SQLite and private server-side file storage (`STORAGE_PROVIDER=local`), requiring zero paid APIs or cloud accounts. Production adapters for **AWS EC2 + S3** and **Render + Supabase** are implemented and configurable via environment variables.

---

## 🖼️ Application Preview

All screenshots below were captured from the live running application at `1440×900` using non-sensitive demo data.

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
      <strong>Create Capsule (12h AM/PM &amp; Quick Presets)</strong><br />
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

## ✨ Key Features

| Category | Capability | Details |
| :--- | :--- | :--- |
| **Vault & Timing** | **Server-Enforced Locking** | Unlock status is evaluated against backend UTC time (`datetime.now(timezone.utc)`). |
| **Scheduling** | **12-Hour AM/PM & Quick Presets** | Clear 12-hour date/time picker with local timezone display plus `2 mins`, `5 mins`, `1 hour`, and `1 day` presets. |
| **Live Feedback** | **Synchronized Countdowns** | Real-time `Days : Hrs : Min : Sec` timers that automatically trigger unlock verification when reaching zero. |
| **Notifications** | **Unlocked Capsule Bell** | Header notification dropdown highlighting newly unlocked capsules with unread badges. |
| **Attachments** | **Private File Uploads** | Supports `JPG`, `PNG`, `WEBP`, `GIF`, `PDF`, and `TXT` (up to `5 MB`) with drag-and-drop preview. |
| **Organization** | **Search, Filter & Sort** | Filter by status (`Locked` / `Unlocked`) or category, search titles safely, and sort by unlock or creation date. |
| **Cloud Storage** | **Pluggable Storage Adapters** | Cleanly switch between `local`, `s3` (AWS S3), and `supabase` (Supabase Storage) without changing app logic. |

---

## ⚙️ How FutureBox Works

1. **Compose & Configure:** Write a message, choose a category (`Personal`, `College Memories`, `Future Goals`, `Family`, `Friendship`, `Other`), optionally attach a photo or document, and pick a future unlock date and time.
2. **Seal in UTC:** The backend validates that the unlock timestamp is in the future, converts it to UTC, saves the metadata in SQLAlchemy, and stores any attachment in private storage.
3. **Wait with Live Countdown:** While `server_utc < unlock_at`, the API strips `message` and attachment metadata from responses and blocks `/api/capsules/:id/attachment` with `403 Forbidden`.
4. **Automatic Unlock:** Once `server_utc >= unlock_at`, the capsule automatically opens—revealing the original message and allowing authenticated attachment preview or download.

---

## 🛠️ Technology Stack

### Implemented & Verified Locally
| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite 6, Tailwind CSS 3.4, Framer Motion, React Router v7, Axios, Lucide React |
| **Backend** | Python 3.11, Flask 3.1, Flask-SQLAlchemy, Flask-CORS, PyJWT, Werkzeug, Gunicorn, Pytest |
| **Local Persistence** | SQLite (`backend/futurebox.db`) + Private Server Directory (`backend/private_uploads/`) |

### Supported Cloud Deployment Targets *(Configurable via Environment Variables)*
| Platform | Role in FutureBox |
| :--- | :--- |
| **AWS EC2** | Application hosting behind Nginx reverse proxy + Gunicorn WSGI server |
| **AWS S3** | Private object storage via `boto3` with `AES256` server-side encryption & 120s presigned URLs |
| **Render** | Free-tier PaaS single-service hosting via `render.yaml` |
| **Supabase** | Managed PostgreSQL database + private Supabase Storage bucket |

---

## 🏗️ System Architecture

### Application Data & Storage Flow

```mermaid
flowchart LR
    User["User Browser<br/>(React + TypeScript SPA)"] -->|HTTPS / REST + JWT| Server["Gunicorn + Flask REST API<br/>(UTC Lock Guard & Ownership Check)"]
    Server -->|SQLAlchemy ORM| DB["SQLite (Local)<br/>or PostgreSQL (Cloud)"]
    Server -->|StorageAdapter| Local["Local Private Dir<br/>(STORAGE_PROVIDER=local)"]
    Server -->|Boto3 + IAM Role| S3["AWS S3 Private Bucket<br/>(STORAGE_PROVIDER=s3)"]
    Server -->|Service Role REST| Supa["Supabase Private Bucket<br/>(STORAGE_PROVIDER=supabase)"]
```

### Capsule Lifecycle Workflow

```mermaid
sequenceDiagram
    actor U as User
    participant FE as React Frontend
    participant API as Flask Backend
    participant DB as Database (UTC)
    participant ST as Private Storage

    U->>FE: Compose capsule + select future unlock time
    FE->>API: POST /api/capsules (Bearer JWT)
    API->>API: Validate future UTC unlock_at & attachment
    API->>ST: Save file with UUID key
    API->>DB: Store capsule metadata + UTC unlock_at
    API-->>FE: 201 Created (status: "locked")

    Note over FE,API: Countdown runs synced to server_time

    FE->>API: GET /api/capsules/:id
    API->>DB: Load capsule & check user_id == current_user.id
    alt server UTC < unlock_at
        API-->>FE: 200 OK (locked — message & attachment omitted)
    else server UTC >= unlock_at
        API-->>FE: 200 OK (unlocked — message & attachment metadata)
        FE->>API: GET /api/capsules/:id/attachment
        API->>ST: Stream private file or return 120s signed URL
        ST-->>FE: Attachment content
    end
```

---

## ☁️ AWS Cloud Integration

> **Status:** Implemented and configurable (`STORAGE_PROVIDER=s3`); documented as a **supported deployment architecture** (not yet provisioned on a live AWS account).

```mermaid
flowchart TB
    Client["End User Browser"] -->|HTTPS (443)| EC2
    subgraph AWS["AWS Cloud (Supported Deployment Architecture)"]
        subgraph EC2["AWS EC2 Instance (Ubuntu + IAM Role)"]
            Nginx["Nginx Reverse Proxy"] --> Gunicorn["Gunicorn WSGI Workers"]
            Gunicorn --> Flask["Flask API + Built React SPA"]
            Flask --> SQLiteOrRDS["SQLite / Managed PostgreSQL"]
        end
        EC2 -->|Boto3 (IAM Temporary Credentials)| S3["Private AWS S3 Bucket<br/>(Block Public Access + SSE-AES256)"]
        S3 -->|120s Presigned URL| Client
    end
```

- **Zero Hardcoded Keys:** On EC2, `boto3` authenticates using an attached **IAM Role** (`FutureBox-EC2-S3-Role`).
- **Private Bucket:** Public access is blocked; downloads use short-lived (`120s`) presigned URLs issued only after ownership and unlock verification.
- See [docs/AWS_DEPLOYMENT.md](docs/AWS_DEPLOYMENT.md) for the complete step-by-step setup and resource cleanup guide.

---

## 🚀 Alternative Cloud Deployment

For free-tier academic demos without AWS billing, FutureBox includes a single-service **`render.yaml`** blueprint pairing **Render** (compute) with **Supabase** (PostgreSQL + private Storage), avoiding Render's ephemeral filesystem limitations.

- See [docs/RENDER_DEPLOYMENT.md](docs/RENDER_DEPLOYMENT.md) for setup instructions.
- *Note: Render + Supabase is an alternative deployment option and does not independently satisfy an AWS-specific academic requirement.*

---

## 🔒 Security and Privacy

- **Password Security:** Passwords are salted and hashed with `Werkzeug` (`generate_password_hash`); plaintext passwords are never stored or returned.
- **Stateless JWT Auth:** HS256 JWT tokens with configurable expiration (`JWT_EXPIRATION_HOURS=24`) and sliding-window rate limiting on `/api/auth/register` and `/api/auth/login`.
- **Ownership Enforcement:** Every capsule endpoint verifies `capsule.user_id == current_user.id`, returning `403 Forbidden` to other users.
- **Server-Enforced Unlocking:** Lock state is computed strictly from server UTC time; locked responses omit `message`, `attachment_name`, and `attachment_mime`, and `/attachment` returns `403`.
- **Private Storage & Path Safety:** Local uploads live in `backend/private_uploads/` outside any static web folder, use UUID filenames, and validate `os.path.realpath` containment against path traversal.
- **Git Safety:** `.gitignore` excludes `.env`, `.env.*`, `*.db`, `*.sqlite*`, `*.pem`, `*.key`, and `backend/private_uploads/`.

---

## 💻 Local Installation Guide (Windows)

### Option 1: Automated Setup
```powershell
.\scripts\setup_local.ps1
```

### Option 2: Manual Setup
1. **Copy environment template:**
   ```powershell
   Copy-Item .env.example .env
   ```
2. **Setup Python backend:**
   ```powershell
   python -m venv backend\.venv
   backend\.venv\Scripts\pip.exe install -r backend\requirements.txt
   backend\.venv\Scripts\python.exe scripts\seed_demo.py
   ```
3. **Build React frontend:**
   ```powershell
   cd frontend
   npm install
   npm run build
   cd ..
   ```
4. **Run the application:**
   - **Single-server mode (Flask serves API + built React SPA):**
     ```powershell
     cd backend
     .\.venv\Scripts\python.exe run.py
     ```
     Open **`http://127.0.0.1:5000`**
   - **Development mode (Vite HMR + Flask API):**
     Run `.\scripts\start_local.ps1` and open **`http://localhost:5173`**.

---

## ⚙️ Environment Configuration

Copy `.env.example` to `.env` to customize local or cloud settings:

| Variable | Default (`local`) | Description |
| :--- | :--- | :--- |
| `APP_ENV` | `development` | `development` or `production` (production requires explicit secrets) |
| `STORAGE_PROVIDER` | `local` | `local`, `s3`, or `supabase` (fails explicitly if misconfigured) |
| `DATABASE_URL` | `sqlite:///futurebox.db` | SQLite path or PostgreSQL connection URI |
| `SECRET_KEY` / `JWT_SECRET_KEY` | Auto-generated in dev | Signing secrets (required in production) |
| `AWS_REGION` / `AWS_S3_BUCKET` | `""` | Required when `STORAGE_PROVIDER=s3` |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | `""` | Required when `STORAGE_PROVIDER=supabase` |

---

## 📡 API Overview

| Domain | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/register` • `POST /api/auth/login` • `POST /api/auth/logout` • `GET /api/auth/me` |
| **Capsules** | `GET /api/capsules` • `POST /api/capsules` • `GET /api/capsules/:id` • `DELETE /api/capsules/:id` • `GET /api/capsules/:id/attachment` |
| **Dashboard & Profile** | `GET /api/dashboard/stats` • `GET /api/profile` • `PUT /api/profile` • `PUT /api/profile/password` |
| **System** | `GET /api/health` • `GET /api/system/info` |

Full request/response details are available in [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md).

---

## 📁 Project Structure

```text
FutureBox/
├── backend/
│   ├── app/
│   │   ├── middleware/          # JWT auth & sliding-window rate limiter
│   │   ├── models/              # SQLAlchemy User & Capsule models
│   │   ├── routes/              # auth, capsules, profile, system blueprints
│   │   ├── services/            # Development-only demo seeder
│   │   ├── storage/             # Local, AWS S3 (Boto3), Supabase adapters
│   │   ├── utils/               # Input, UTC datetime & file validators
│   │   ├── __init__.py          # Flask app factory & SPA static serving
│   │   └── config.py            # Environment configuration
│   ├── tests/test_futurebox.py  # Automated pytest suite
│   ├── pytest.ini
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── components/          # CapsuleCard, CountdownTimer, SVG Illustrations
│   │   ├── context/             # AuthContext
│   │   ├── layouts/             # DashboardLayout (sidebar, bell notifications)
│   │   ├── pages/               # Landing, Auth, Dashboard, Create, Vault, Detail, Settings, About
│   │   ├── services/api.ts
│   │   ├── types/index.ts
│   │   └── utils/time.ts
│   ├── package.json
│   └── vite.config.ts
├── docs/
│   ├── assets/banner.svg
│   ├── screenshots/             # 1440x900 application screenshots
│   ├── API_DOCUMENTATION.md
│   ├── ARCHITECTURE.md
│   ├── AWS_DEPLOYMENT.md
│   ├── PROJECT_REPORT.md
│   ├── RENDER_DEPLOYMENT.md
│   └── VIVA_QUESTIONS.md
├── scripts/                     # setup_local.ps1, start_local.ps1, seed_demo.py
├── .env.example
├── .gitignore
├── render.yaml
└── README.md
```

---

## 🧪 Testing and Quality Assurance

Run the automated backend test suite:
```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
```

**Verified Test Results (`8 passed in 2.07s`):**
- `test_health_and_system_info` — health & active storage/DB reporting
- `test_auth_flow_and_validation` — registration, duplicate email `409`, wrong password `401`, JWT `/me`
- `test_reject_past_unlock_date` — rejects past unlock timestamps with `400`
- `test_locked_capsule_hides_private_content_and_blocks_attachment` — verifies `message` is omitted & `/attachment` returns `403`
- `test_ownership_enforcement_across_users` — verifies cross-user read, download, and delete return `403`
- `test_unlock_at_server_time_and_delete` — verifies server-time unlocking, attachment streaming, stats update, and file cleanup on delete
- `test_profile_and_password_update` — verifies display name, preferences, and password update
- `test_cloud_storage_does_not_silently_fallback` — verifies explicit `StorageError` when cloud config is missing

**Frontend Production Build:**
`tsc -b && vite build` compiles with zero TypeScript or bundler errors.

---

## 🔮 Future Enhancements

- Optional client-side envelope encryption (Web Crypto API) for zero-knowledge message storage
- Email/push notifications when a capsule unlocks via AWS SES or Resend
- Shared family/group capsules with multi-recipient unlock permissions
- Scheduled automated database backups to AWS S3

---

## 👤 Author

**FutureBox** — Individual College Cloud Computing Project  
Built with Python Flask, React, TypeScript, and Tailwind CSS.

---

## 🙏 Acknowledgements

- [Shields.io](https://shields.io/) for documentation badges
- [Mermaid.js](https://mermaid.js.org/) for GitHub-native architecture diagrams
- [Lucide Icons](https://lucide.dev/) and [Framer Motion](https://www.framer.com/motion/) for UI iconography and transitions
- [docs/VIVA_QUESTIONS.md](docs/VIVA_QUESTIONS.md) & [docs/PROJECT_REPORT.md](docs/PROJECT_REPORT.md) for academic viva preparation
