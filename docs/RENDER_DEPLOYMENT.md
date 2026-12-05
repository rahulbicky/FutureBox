# Alternative Deployment: Render + Supabase (Free Tier)

> **Academic Note:** Render and Supabase are provided as an alternative free-tier deployment option. They **do not** independently satisfy an AWS-specific academic requirement (use [AWS_DEPLOYMENT.md](AWS_DEPLOYMENT.md) for AWS EC2 + AWS S3).

---

## Why Supabase PostgreSQL + Supabase Storage?

Render's free-tier web service uses an **ephemeral filesystem**, meaning local SQLite files and `private_uploads/` are wiped on redeploy or sleep. Pairing Render with **Supabase PostgreSQL** and **Supabase Storage** ensures both capsule metadata and uploaded files persist permanently.

---

## 1. Setup Supabase Project

1. Create a free project at Supabase.
2. **PostgreSQL Database (Session Pooler recommended for Render IPv4 compatibility):**
   - Open **Project Settings → Database → Connect** and choose **Session Pooler** (IPv4 compatible).
   - Copy the **Connection String (URI)**.
   - FutureBox automatically normalizes `postgres://` / `postgresql://` to `postgresql+psycopg://` (using `psycopg[binary]`), appends `sslmode=require`, and enables `pool_pre_ping` + `pool_recycle=300`.
3. **Private Storage Bucket:**
   - Go to **Storage → New bucket**.
   - Name it `futurebox-capsules`.
   - Keep **Public bucket** **UNCHECKED** (private).
4. **API Credentials:** Copy `Project URL` (`SUPABASE_URL`) and `service_role` key (`SUPABASE_SERVICE_ROLE_KEY`) from **Project Settings → API**. Keep `service_role` strictly on the backend.

---

## 2. Deploy on Render Using `render.yaml`

1. Push your repository to GitHub.
2. In the **Render Dashboard**, choose **New → Blueprint** and select your repository.
3. Render automatically reads `render.yaml` and `.python-version`, which:
   - Pins Python `3.12.8` for full compatibility with `psycopg[binary]` and `SQLAlchemy`
   - Builds the React frontend (`npm run build`)
   - Installs Python dependencies (`pip install -r requirements.txt`)
   - Starts Gunicorn (`gunicorn --bind 0.0.0.0:$PORT --workers 2 --timeout 120 run:app`) so Flask serves both `/api/*` and the built React SPA in a single service.
4. Set the remaining secret environment variables in Render:
   - `DATABASE_URL` = Supabase PostgreSQL URI
   - `SUPABASE_URL` = Your Supabase Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = Your Supabase Service Role Key
   - `SUPABASE_STORAGE_BUCKET` = `futurebox-capsules`
5. Deploy and verify `/api/health` and `/api/system/info`.
