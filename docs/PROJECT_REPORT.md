# FutureBox — Cloud-Based Digital Time Capsule
## Academic Project Report Summary

### 1. Abstract
**FutureBox** (*Preserve today. Unlock tomorrow.*) is a cloud-based digital time capsule application designed to securely store personal letters, goals, and media attachments until a user-defined future date and time. The project demonstrates practical cloud engineering principles including stateless RESTful APIs, server-enforced temporal access control, pluggable cloud object storage (Local, AWS S3, Supabase Storage), and production-ready deployment on AWS EC2 and Render.

### 2. Problem Statement
Digital memories are often scattered across devices or exposed in plain cloud folders without temporal privacy controls. FutureBox solves this by providing a dedicated vault where sealed capsules remain inaccessible—even to the owner—until the trusted server UTC clock passes the scheduled unlock timestamp.

### 3. System Modules
1. **Authentication & Profile Module:** User registration, login, JWT session management, password hashing, profile updates, and rate-limited auth endpoints.
2. **Capsule Vault Module:** Capsule creation with future-date validation, file upload validation (type & size), UTC timestamp storage, and dynamic lock/unlock evaluation.
3. **Storage Abstraction Module:** Unified `StorageAdapter` interface supporting Local Private Storage, AWS S3 (`boto3` + presigned URLs), and Supabase Storage.
4. **Frontend Dashboard Module:** Responsive React + TypeScript UI with live countdown timers, search/filter controls, drag-and-drop uploads, and custom SVG illustrations.

### 4. Security & Reliability
- Backend-enforced lock status using UTC server time
- Strict ownership verification (`403 Forbidden` for unauthorized users)
- Private storage with zero public static exposure
- Automated `pytest` verification suite covering authentication, ownership isolation, locked content redaction, and timed unlocking

### 5. Conclusion
FutureBox delivers an end-to-end, locally runnable, and cloud-deployable time capsule platform that balances clean academic explainability with production-grade security and UI polish.
