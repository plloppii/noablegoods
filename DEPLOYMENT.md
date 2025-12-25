# Deployment Guide for Noable Goods

This guide covers multiple deployment options for the Noable Goods 3D printing marketplace.

## Option 1: Local Deployment with Docker (Recommended for Development)

### Prerequisites
- Docker Desktop installed ([Download](https://www.docker.com/products/docker-desktop))
- Docker Compose (included with Docker Desktop)

### Steps

1. **Clone and navigate to the project**:
```bash
cd noablegoods
```

2. **Create environment files** (already created):
- `backend/.env` - Backend configuration
- `frontend/.env.local` - Frontend configuration

3. **Start all services**:
```bash
docker compose up -d
```

4. **Wait for services to start** (about 1-2 minutes):
```bash
docker compose logs -f
```

5. **Access the application**:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

6. **Create an admin user**:
```bash
# First, register a user through the UI at http://localhost:3000/register
# Then, make them admin via database:
docker exec -it noablegoods-db psql -U postgres -d noablegoods
UPDATE users SET is_admin = true WHERE username = 'your_username';
\q
```

7. **Stop services**:
```bash
docker compose down
```

8. **View logs**:
```bash
docker compose logs backend
docker compose logs frontend
docker compose logs db
```

---

## Option 2: Cloud Deployment (Recommended for Production)

### A. Frontend on Vercel

1. **Install Vercel CLI**:
```bash
npm install -g vercel
```

2. **Deploy frontend**:
```bash
cd frontend
vercel
```

3. **Set environment variables in Vercel dashboard**:
- `NEXT_PUBLIC_API_URL` - Your backend API URL

### B. Backend on Railway.app

1. **Install Railway CLI**:
```bash
npm install -g @railway/cli
```

2. **Login to Railway**:
```bash
railway login
```

3. **Create new project**:
```bash
cd backend
railway init
```

4. **Add PostgreSQL database**:
```bash
railway add
# Select PostgreSQL
```

5. **Set environment variables**:
```bash
railway variables set SECRET_KEY="your-secret-key-here"
```

6. **Deploy**:
```bash
railway up
```

### C. Alternative: Backend on Render.com

1. Go to [Render.com](https://render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Environment**: Python 3.11
5. Add PostgreSQL database (Render Dashboard → New → PostgreSQL)
6. Set environment variables in Render dashboard

---

## Option 3: VPS Deployment (DigitalOcean, AWS EC2, etc.)

### Prerequisites
- Ubuntu 22.04 VPS
- SSH access
- Domain name (optional)

### Steps

1. **SSH into your server**:
```bash
ssh root@your-server-ip
```

2. **Install Docker and Docker Compose**:
```bash
# Update packages
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
apt install docker-compose-plugin -y
```

3. **Clone repository**:
```bash
git clone https://github.com/your-username/noablegoods.git
cd noablegoods
```

4. **Configure environment**:
```bash
# Edit backend/.env
nano backend/.env
# Update SECRET_KEY with a secure random string

# Edit frontend/.env.local
nano frontend/.env.local
# Update NEXT_PUBLIC_API_URL to your domain or IP
```

5. **Start services**:
```bash
docker compose up -d
```

6. **Set up Nginx reverse proxy** (optional but recommended):
```bash
apt install nginx -y

# Create Nginx config
nano /etc/nginx/sites-available/noablegoods
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Enable the site:
```bash
ln -s /etc/nginx/sites-available/noablegoods /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

7. **Set up SSL with Let's Encrypt** (recommended):
```bash
apt install certbot python3-certbot-nginx -y
certbot --nginx -d your-domain.com
```

---

## Option 4: Manual Deployment (Without Docker)

### Backend Setup

1. **Install Python 3.11**:
```bash
apt install python3.11 python3.11-venv python3-pip postgresql postgresql-contrib -y
```

2. **Set up PostgreSQL**:
```bash
sudo -u postgres psql
CREATE DATABASE noablegoods;
CREATE USER postgres WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE noablegoods TO postgres;
\q
```

3. **Set up Python environment**:
```bash
cd backend
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

4. **Configure environment**:
```bash
cp .env.example .env
# Edit .env with your database credentials
nano .env
```

5. **Run backend**:
```bash
# Development
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# Production with Gunicorn
pip install gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Frontend Setup

1. **Install Node.js 18+**:
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs
```

2. **Install dependencies**:
```bash
cd frontend
npm install
```

3. **Configure environment**:
```bash
cp .env.local.example .env.local
nano .env.local
# Update NEXT_PUBLIC_API_URL
```

4. **Build and run**:
```bash
# Development
npm run dev

# Production
npm run build
npm start
```

---

## Option 5: Kubernetes Deployment

For large-scale production deployments, I can help you create Kubernetes manifests. Let me know if you need this option.

---

## Post-Deployment Steps

### 1. Create Admin User

After deployment, create your first admin user:

**Using Docker**:
```bash
docker exec -it noablegoods-db psql -U postgres -d noablegoods
UPDATE users SET is_admin = true WHERE username = 'your_username';
\q
```

**Direct PostgreSQL**:
```bash
psql -U postgres -d noablegoods
UPDATE users SET is_admin = true WHERE username = 'your_username';
\q
```

### 2. Security Checklist

- [ ] Change `SECRET_KEY` in backend/.env to a secure random string
- [ ] Use strong PostgreSQL password
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS properly in `backend/app/main.py`
- [ ] Set up firewall rules
- [ ] Enable backup for PostgreSQL database
- [ ] Set up monitoring and logging

### 3. Monitoring

**View Docker logs**:
```bash
docker compose logs -f backend
docker compose logs -f frontend
```

**Database backup**:
```bash
docker exec noablegoods-db pg_dump -U postgres noablegoods > backup.sql
```

---

## Troubleshooting

### Services won't start
```bash
docker compose down
docker compose up -d
docker compose logs -f
```

### Database connection issues
- Check if PostgreSQL is running: `docker ps`
- Verify credentials in `backend/.env`
- Check logs: `docker compose logs db`

### Frontend can't connect to backend
- Verify `NEXT_PUBLIC_API_URL` in `frontend/.env.local`
- Check CORS settings in `backend/app/main.py`
- Ensure backend is running: `curl http://localhost:8000/health`

### Port already in use
```bash
# Change ports in docker-compose.yml
# For example, change "3000:3000" to "3001:3000"
```

---

## Need Help?

Choose the deployment option that best fits your needs:
- **Local development**: Option 1 (Docker)
- **Quick cloud deployment**: Option 2 (Vercel + Railway)
- **Full control**: Option 3 (VPS)
- **Existing infrastructure**: Option 4 (Manual)

For further assistance, open an issue on GitHub.
