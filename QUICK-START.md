# Quick Start Guide

Choose your deployment method:

## 🚀 Fastest: One-Command Local Deployment

If you have Docker Desktop installed:

```bash
./scripts/deploy-local.sh
```

Then visit http://localhost:3000

---

## ☁️ Cloud Deployment (Free Tier Available)

### Option A: Vercel (Frontend) + Railway (Backend + Database)

**Total time: ~10 minutes**

#### 1. Deploy Backend on Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Deploy backend
cd backend
railway init
railway add # Select PostgreSQL
railway up

# Note the URL Railway gives you
```

#### 2. Deploy Frontend on Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd frontend
vercel

# When prompted, set environment variable:
# NEXT_PUBLIC_API_URL = your-railway-backend-url/api/v1
```

**Done!** Vercel will give you a live URL.

---

### Option B: Render.com (All-in-One)

**Total time: ~5 minutes** (all through web interface)

1. Go to [render.com](https://render.com) and sign up
2. Click "New +" → "PostgreSQL" → Create database
3. Click "New +" → "Web Service"
   - Connect your GitHub repo
   - Root Directory: `backend`
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Add environment variables from `backend/.env.example`
4. Click "New +" → "Static Site"
   - Root Directory: `frontend`
   - Build Command: `npm install && npm run build`
   - Publish Directory: `.next`
   - Add environment variable: `NEXT_PUBLIC_API_URL`

---

## 💻 Local Development (Without Docker)

### Terminal 1 - Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Start PostgreSQL (or use Docker just for DB)
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:15-alpine

# Run backend
uvicorn app.main:app --reload
```

### Terminal 2 - Frontend
```bash
cd frontend
npm install
npm run dev
```

Visit http://localhost:3000

---

## 🎯 Next Steps After Deployment

1. **Register a user** at your deployed URL
2. **Make yourself admin**:
   ```bash
   # If using Docker locally:
   ./scripts/create-admin.sh your_username

   # If using cloud database, connect and run:
   UPDATE users SET is_admin = true WHERE username = 'your_username';
   ```
3. **Start using**:
   - Upload 3D models
   - Create print listings
   - Browse marketplace
   - Process orders (as admin)

---

## 🆘 Need Help?

- **Docker issues**: Install [Docker Desktop](https://www.docker.com/products/docker-desktop)
- **Cloud deployment**: See detailed [DEPLOYMENT.md](DEPLOYMENT.md)
- **Errors**: Check logs with `docker compose logs -f`

---

## 🔐 Security Reminder

Before production deployment:
- Change `SECRET_KEY` in `backend/.env`
- Use strong database password
- Enable HTTPS
- Review CORS settings in `backend/app/main.py`
