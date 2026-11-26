# Free Public Deployment Guide (Render + Vercel / Netlify + PostgreSQL)

LoadOpt runs completely free without Azure or paid cloud subscriptions using:
- **Backend + Database**: **Render** (FastAPI Web Service + Managed PostgreSQL free tier, or **Neon** free PostgreSQL / local SQLite fallback)
- **Frontend**: **Vercel** or **Netlify** (React 19 + Vite static hosting)

---

## Step 1: Push Your Latest Code to GitHub

Ensure `.env`, `.env.local`, and `*.db` remain untracked (`.gitignore` already excludes them), then commit and push to your repository.

---

## Step 2: Deploy Backend & Free PostgreSQL on Render

### Option A: One-Click Blueprint (`render.yaml`)
1. Sign in to [Render](https://render.com) with GitHub.
2. Click **New +** -> **Blueprint** and select your `Loadopt` repository.
3. Render reads [`render.yaml`](../render.yaml), creates:
   - Free PostgreSQL database (`loadopt-db`)
   - Free Python Web Service (`loadopt-api`) with:
     - **Root Directory**: `backend`
     - **Build Command**: `pip install -r requirements.txt`
     - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
     - **Health Check Path**: `/api/health`
4. When prompted, enter values for:
   - `CORS_ORIGINS`: your Vercel/Netlify URL once deployed (for example `https://loadopt.vercel.app`)
   - `ADMIN_PASSWORD`, `MANAGER_PASSWORD`, `VIEWER_PASSWORD`: passwords you want to assign to the 3 initial accounts on first boot
5. Note your backend URL, e.g. `https://loadopt-api.onrender.com`, and confirm `https://loadopt-api.onrender.com/api/health` returns `{"status":"healthy","database":"connected"}`.

### Option B: Manual Render Web Service + External PostgreSQL (Neon / Supabase)
1. Create a free PostgreSQL database on [Neon](https://neon.tech) or Render PostgreSQL and copy the `DATABASE_URL` connection string (`postgresql://...` or `postgres://...`).
2. On Render, click **New +** -> **Web Service** -> connect your repo:
   - **Root Directory**: `backend`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Add Environment Variables:
   - `ENVIRONMENT=production`
   - `AUTO_SEED_DEMO=true`
   - `SECRET_KEY=<generate a random 32+ character string>`
   - `DATABASE_URL=<your PostgreSQL URL>` (omit only if testing ephemeral SQLite)
   - `CORS_ORIGINS=https://your-frontend.vercel.app`
   - `ADMIN_PASSWORD`, `MANAGER_PASSWORD`, `VIEWER_PASSWORD`

---

## Step 3: Deploy Frontend on Vercel or Netlify

### Deploy on Vercel (Recommended)
1. Sign in to [Vercel](https://vercel.com) -> **Add New Project** -> import `Loadopt`.
2. Set:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add Environment Variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
   - *(Optional for live demo convenience only)*: `VITE_DEMO_ADMIN_PASSWORD`, `VITE_DEMO_MANAGER_PASSWORD`, `VITE_DEMO_VIEWER_PASSWORD` if you want the role quick-fill cards to pre-populate passwords.
4. Click **Deploy**. SPA routing is handled automatically by [`frontend/vercel.json`](../frontend/vercel.json).

### Deploy on Netlify (Alternative)
1. Sign in to [Netlify](https://app.netlify.com) -> **Add new site** -> **Import an existing project**.
2. Set:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
3. Add Environment Variable `VITE_API_URL=https://<your-render-service>.onrender.com/api` under **Site configuration -> Environment variables**.
4. SPA rewrites are configured automatically via [`frontend/netlify.toml`](../frontend/netlify.toml) and [`frontend/public/_redirects`](../frontend/public/_redirects).

---

## Step 4: Link CORS Origin Back to Render

After Vercel or Netlify gives you your final public HTTPS domain (e.g. `https://loadopt-xyz.vercel.app`):
1. Open Render Dashboard -> `loadopt-api` -> **Environment**.
2. Set `CORS_ORIGINS=https://loadopt-xyz.vercel.app` (no trailing slash).
3. Save changes so Render restarts with strict origin validation enabled.

> **Free-Tier Cold Start Note**: Render free web services spin down after 15 minutes of inactivity. The first request after idle takes ~30–50 seconds while the server wakes up.
