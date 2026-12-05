# FutureBox Career & Portfolio Showcase

## 1. Resume Project Description

**FutureBox — Cloud-Based Digital Time Capsule** | *React, TypeScript, Tailwind CSS, Python, Flask, PostgreSQL, Supabase, Render*  
[Live Demo](https://futurebox.onrender.com) • [GitHub](https://github.com/rahulbicky/FutureBox)

- Built a full-stack digital time capsule platform where users seal personal letters and file attachments until a chosen future UTC timestamp, with **server-enforced temporal access control** preventing early access or client-clock tampering.
- Engineered a **RESTful Flask API** with JWT authentication, `Werkzeug` password hashing, per-user ownership enforcement, sliding-window auth rate limiting, and SQLAlchemy ORM supporting both **SQLite** (local) and **Supabase PostgreSQL** (production).
- Implemented a pluggable **`StorageAdapter` abstraction** (`local`, `supabase`, and `aws s3` via `boto3`) issuing short-lived 120-second signed download URLs only after ownership and UTC unlock verification.
- Deployed a single-service architecture on **Render** (Gunicorn + Flask serving the built React SPA), resolving Python 3.14 wheel incompatibility by pinning Python `3.12.8`, migrating to `psycopg[binary]`, and configuring Supabase Session Pooler SSL (`sslmode=require`, `pool_pre_ping`).
- Verified core auth, ownership isolation, locked-content redaction, and UTC unlock logic with an automated **9-test `pytest` suite** and TypeScript/Vite production build.

---

## 2. LinkedIn Project Announcement

> **Excited to share FutureBox — a Cloud-Based Digital Time Capsule I built and deployed!**
>
> **The idea:** *Preserve today. Unlock tomorrow.* Users can write letters, set future goals, attach photos or documents, and seal them until a specific future date and time.
>
> **What makes it technically interesting:**
> - **Server-Enforced Time-Locking:** Changing your browser clock won't unlock a capsule early. The Flask backend evaluates every request against UTC server time and omits private content and attachment access (`403 Forbidden`) until `unlock_at` is reached.
> - **Pluggable Storage Architecture:** Designed a clean `StorageAdapter` layer supporting local private storage, Supabase Storage (120s signed URLs), and AWS S3 (`boto3` + presigned URLs).
> - **Cloud Deployment:** Deployed on **Render** with **Supabase PostgreSQL** (using `psycopg[binary]`, Session Pooler SSL, and Python `3.12.8`) serving a **React + TypeScript + Tailwind CSS** frontend.
>
> **Live Demo:** https://futurebox.onrender.com  
> **GitHub Repo:** https://github.com/rahulbicky/FutureBox
>
> Feedback and suggestions are always welcome!  
> `#FullStack #Python #Flask #React #TypeScript #PostgreSQL #Supabase #Render #CloudComputing`

---

## 3. 60-Second Interview Introduction

> "One of my favorite recent projects is **FutureBox**, a cloud-based digital time capsule web app built with **React, TypeScript, Flask, and PostgreSQL**.
>
> The core problem I wanted to solve was enforcing **true server-side time-locking**: users can seal messages and file attachments for a future date, and even if someone inspects the API or changes their device clock, the Flask backend strips private content and blocks file downloads until the server's UTC clock passes the unlock timestamp.
>
> On the backend, I implemented JWT authentication, strict ownership checks, and a pluggable `StorageAdapter` supporting local private storage, Supabase Storage, and AWS S3 via Boto3. I deployed it as a single service on **Render** connected to **Supabase PostgreSQL**—where I also debugged a real deployment issue involving Python 3.14 wheel compatibility by pinning Python 3.12, migrating to `psycopg` v3, and configuring Session Pooler SSL.
>
> All 9 local backend security and API tests pass, and the live app is running on Render, with end-to-end production Storage upload testing as my next verification step."
