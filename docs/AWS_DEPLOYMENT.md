# AWS EC2 + AWS S3 Deployment Guide

This guide explains how to deploy FutureBox on **AWS** using **AWS EC2** (application hosting) and **AWS S3** (private object storage) to satisfy the two-AWS-service academic requirement.

---

## 1. Create a Private AWS S3 Bucket

1. Open the **AWS S3 Console** and click **Create bucket**.
2. Enter a globally unique bucket name (e.g., `futurebox-capsules-prod-<yourname>`).
3. Select your region (e.g., `ap-south-1`).
4. Keep **Block all public access** enabled (**ON**).
5. Enable **Default encryption** (`SSE-S3` / `AES-256`).
6. Click **Create bucket**.

---

## 2. Create an IAM Role for EC2

Never hardcode AWS access keys on an EC2 instance. Use an **IAM Role**:

1. Open **IAM → Roles → Create role**.
2. Select **AWS service** → **EC2** → **Next**.
3. Create an inline or custom policy granting least-privilege access to your bucket only:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
         "Resource": "arn:aws:s3:::futurebox-capsules-prod-<yourname>/capsules/*"
       }
     ]
   }
   ```
4. Name the role `FutureBox-EC2-S3-Role`.

---

## 3. Launch an AWS EC2 Instance

1. Open **EC2 → Launch instance**.
2. **AMI:** Ubuntu Server 24.04 LTS (Free Tier eligible `t2.micro` or `t3.micro`).
3. **Key pair:** Create/select `.pem` key for SSH.
4. **Security Group:** Allow inbound:
   - `SSH (22)` from **My IP**
   - `HTTP (80)` from `0.0.0.0/0`
   - `HTTPS (443)` from `0.0.0.0/0`
5. **Advanced details → IAM instance profile:** Attach `FutureBox-EC2-S3-Role`.

---

## 4. Install Dependencies & Build on EC2

SSH into your EC2 instance and run:

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y python3-pip python3-venv nginx git curl

# Install Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Clone or upload FutureBox
cd /var/www
sudo git clone <YOUR_REPO_URL> futurebox
sudo chown -R ubuntu:ubuntu /var/www/futurebox
cd /var/www/futurebox

# Build React Frontend (served directly by Flask)
cd frontend && npm install && npm run build && cd ..

# Setup Python Virtual Environment
python3 -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt
```

---

## 5. Production Environment Variables (`.env`)

Create `/var/www/futurebox/.env`:

```env
APP_ENV=production
FLASK_DEBUG=false
STORAGE_PROVIDER=s3
ALLOW_DEMO_SEED=false

DATABASE_URL=sqlite:////var/www/futurebox/backend/futurebox.db
SECRET_KEY=<generate-64-char-random-string>
JWT_SECRET_KEY=<generate-64-char-random-string>

AWS_REGION=ap-south-1
AWS_S3_BUCKET=futurebox-capsules-prod-<yourname>
```

---

## 6. Configure Gunicorn Systemd Service

Create `/etc/systemd/system/futurebox.service`:

```ini
[Unit]
Description=FutureBox Gunicorn Service
After=network.target

[Service]
User=ubuntu
Group=www-data
WorkingDirectory=/var/www/futurebox/backend
EnvironmentFile=/var/www/futurebox/.env
ExecStart=/var/www/futurebox/backend/.venv/bin/gunicorn --workers 2 --bind 127.0.0.1:5000 run:app
Restart=always

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now futurebox
```

---

## 7. Configure Nginx Reverse Proxy & HTTPS

Create `/etc/nginx/sites-available/futurebox`:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    client_max_body_size 6M;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable and reload Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/futurebox /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Optional HTTPS with Let's Encrypt Certbot (requires a domain name):
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## 8. AWS Resource Cleanup (Avoid Charges)

After your viva/demonstration:
1. **Empty and delete the S3 bucket** in the S3 Console.
2. **Terminate the EC2 instance** in the EC2 Console.
3. **Delete the IAM role** `FutureBox-EC2-S3-Role` if no longer needed.
