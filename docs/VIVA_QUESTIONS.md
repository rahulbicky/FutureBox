# FutureBox Academic Viva Questions & Answers

### 1. What is FutureBox?
FutureBox is a cloud-based digital time capsule web application where users store messages, photos, and memories that remain locked on the backend until a chosen future UTC date and time.

### 2. What is Cloud Computing?
Cloud computing is the on-demand delivery of IT resources (compute, storage, databases, networking) over the internet with pay-as-you-go or scalable provisioning instead of owning physical servers.

### 3. Which cloud service models (IaaS, PaaS, SaaS) does FutureBox demonstrate?
- **IaaS:** AWS EC2 (virtual machine hosting) when deployed on AWS.
- **PaaS:** Render (managed runtime) when using the alternative Render deployment.
- **SaaS:** FutureBox itself acts as a Software-as-a-Service dashboard for end users.

### 4. What is AWS EC2?
Amazon Elastic Compute Cloud (EC2) provides resizable virtual machines (instances) in the cloud. In FutureBox, EC2 hosts the Nginx reverse proxy, Gunicorn WSGI server, Flask API, and built React frontend.

### 5. What is a Virtual Machine (VM)?
A Virtual Machine is a software-emulated computer running an operating system and applications on top of physical server hardware managed by a hypervisor.

### 6. What is AWS S3?
Amazon Simple Storage Service (S3) is a scalable object storage service. FutureBox uses a private S3 bucket to store uploaded capsule photos and documents securely outside the EC2 filesystem.

### 7. What is the difference between Object Storage (S3) and Block Storage (EBS)?
Block storage (like EBS attached to EC2) acts like a local hard drive for the OS and databases. Object storage (like S3) stores unstructured files as objects with metadata and unique keys, accessed over HTTP/HTTPS APIs.

### 8. What is IAM and why does FutureBox use an IAM Role on EC2?
AWS Identity and Access Management (IAM) controls permissions to AWS resources. Attaching an IAM Role to the EC2 instance lets `boto3` authenticate to S3 automatically via temporary credentials without hardcoding access keys in `.env` or source code.

### 9. How does FutureBox prevent unauthorized access to S3 files?
The S3 bucket blocks all public access. The Flask backend verifies JWT authentication, capsule ownership, and server UTC unlock time first, and only then generates a short-lived (120-second) presigned URL.

### 10. Why is time-capsule unlocking enforced on the backend instead of the frontend?
Frontend JavaScript runs on the user's device, where the user can change the system clock or inspect network responses. Enforcing unlock checks in Flask using trusted server UTC time guarantees security.

### 11. Can changing the browser/system clock unlock a FutureBox capsule?
No. Even if the frontend countdown reaches zero due to a manipulated client clock, the Flask API checks `datetime.now(timezone.utc) >= capsule.unlock_at` and strips `message` and attachment access while locked.

### 12. Why are timestamps stored in UTC?
Storing all `created_at` and `unlock_at` timestamps in UTC avoids timezone ambiguity and daylight-saving bugs across servers and clients. The frontend converts UTC ISO strings into the user's local timezone for display.

### 13. Do we need a background cron job to unlock capsules?
No. Unlocking is computed dynamically at request time by comparing current server UTC time against `unlock_at`, which is simpler, stateless, and has zero cron failure modes.

### 14. What is a REST API?
REST (Representational State Transfer) is an architectural style for web APIs using standard HTTP methods (`GET`, `POST`, `PUT`, `DELETE`), stateless requests, and JSON payloads.

### 15. How does authentication work in FutureBox?
Users register or log in with email and password. Passwords are hashed using Werkzeug (`scrypt`/`pbkdf2:sha256`). On login, Flask issues a signed HS256 JWT token with expiration, which the React client sends in the `Authorization: Bearer <token>` header.

### 16. How is password security handled?
Plaintext passwords are never stored or returned. `User.set_password()` stores a salted cryptographic hash, and `check_password()` verifies hashes in constant time.

### 17. How does FutureBox prevent one user from viewing another user's capsule?
Every capsule stores a `user_id` foreign key. Protected endpoints compare `capsule.user_id != g.current_user.id` and return `403 Forbidden` if they do not match.

### 18. How does FutureBox prevent path traversal in local file storage?
`LocalStorageAdapter` generates random UUID filenames, sanitizes original filenames with `secure_filename`, and verifies that `os.path.realpath` resolves inside `backend/private_uploads/`.

### 19. Why is `backend/private_uploads/` kept outside Flask's static folder?
Files inside a static folder can be downloaded directly by guessing URLs without authentication. Keeping uploads in a private directory forces every download through the authenticated, unlock-checked `/api/capsules/:id/attachment` endpoint.

### 20. What is Flask-SQLAlchemy and why is it used?
Flask-SQLAlchemy is an ORM (Object-Relational Mapper) that maps Python classes (`User`, `Capsule`) to database tables, allowing FutureBox to switch between SQLite (local) and PostgreSQL (production) with minimal configuration changes.

### 21. What is Gunicorn and why not use Flask's built-in server in production?
Flask's built-in server is single-threaded and meant only for development. Gunicorn is a production WSGI HTTP server that manages multiple worker processes for concurrency and stability.

### 22. Why is Nginx used in front of Gunicorn on EC2?
Nginx acts as a reverse proxy that handles client connections, TLS/HTTPS termination, request size limits, and static buffering efficiently before forwarding requests to Gunicorn.

### 23. What is CORS and how is it configured?
Cross-Origin Resource Sharing (CORS) controls which frontend origins can call the API. FutureBox restricts `/api/*` CORS origins via the `CORS_ORIGINS` environment variable.

### 24. What happens if `STORAGE_PROVIDER=s3` is set without valid AWS credentials?
FutureBox raises an explicit `StorageError` and returns an error response rather than silently falling back to local storage, preventing accidental data loss on ephemeral cloud hosts.

### 25. Why does the Render deployment use Supabase instead of local SQLite?
Render's free tier uses an ephemeral filesystem that resets on redeploys or restarts. Supabase provides persistent managed PostgreSQL and private object storage.
