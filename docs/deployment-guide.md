# Deployment Guide

This guide covers how to deploy the **Used Car Price Prediction** application, including the current architecture (TanStack Start + Vite) and how to configure **Vercel** and **Render** if you host the frontend and an optional Python backend separately.

---

## Understanding What Needs to Be Deployed

In the current repository:

- **Web App (`src/`):** A full-stack-capable **TanStack Start** (React + TypeScript + Vite + Nitro) application. Predictions run directly via `src/lib/predict.ts` using the weights exported to `src/lib/model.json`.
- **ML Script (`ml/train_model.py`):** Runs offline during development to produce `ml/car_price_model.joblib` and `src/lib/model.json`. There is **no Flask or FastAPI backend server** in the current codebase.
- **Default Build Target:** `vite.config.ts` uses `@lovable.dev/vite-tanstack-config`, which enables Nitro with Cloudflare as its default preset.

---

## Option A: Deploying the Web App on Vercel

1. **Push your repository to GitHub** (see the Git workflow in the root `README.md`).
2. Log in to [Vercel](https://vercel.com/) and click **Add New → Project**.
3. **Import your GitHub repository** (`prediction-of-used-car-prices`).
4. Configure the project settings:
   - **Framework Preset:** `Vite` (or `Other` if using Nitro's Vercel preset)
   - **Root Directory:** `.` (repository root, where `package.json` lives)
   - **Install Command:** `bun install` (or `npm install`)
   - **Build Command:** `bun run build` (or `npm run build`)
   - **Output Directory:** `.output/public` (if serving the Nitro static public directory) — *Note:* Because `vite.config.ts` uses `@lovable.dev/vite-tanstack-config` with Nitro targeting Cloudflare by default, verify the generated `.output/` directory locally after `bun run build` or configure Nitro's `preset: "vercel"` if deploying SSR functions on Vercel.
5. **Environment Variables:** None are required by the current application. (If you add a backend API later, add `VITE_API_URL` here.)
6. Click **Deploy** to obtain your public `https://<project>.vercel.app` URL.
7. **Automatic Deployments:** Every `git push` to `main` automatically triggers a new Vercel deployment.

---

## Option B: Deploying on Render

### Case 1: Hosting the Current Web App on Render (Node Web Service)

If you want to run the built Nitro server from the current repository on Render:

1. Log in to [Render](https://render.com/) and click **New → Web Service**.
2. Connect your GitHub repository (`prediction-of-used-car-prices`).
3. Configure the service:
   - **Environment / Runtime:** `Node`
   - **Root Directory:** `.`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `node .output/server/index.mjs` *(verify the exact generated Nitro entry filename under `.output/server/` after running `npm run build` locally)*
4. Click **Create Web Service**.

### Case 2: Deploying an Optional Python ML API on Render (Future Extension)

If you later decide to expose `ml/car_price_model.joblib` behind a Python REST API (for example, using **Flask** or **FastAPI** in a `backend/` folder) instead of using `src/lib/model.json`:

1. Create a Python API server (e.g., `backend/app.py` with `flask` + `flask-cors` + `gunicorn`, or `fastapi` + `uvicorn`) that loads `ml/car_price_model.joblib`.
2. In Render, click **New → Web Service** and connect your GitHub repo.
3. Configure the Python service:
   - **Runtime:** `Python 3`
   - **Root Directory:** `backend` (or `.` if `requirements.txt` is at root)
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command (example):**
     - Flask: `gunicorn app:app`
     - FastAPI: `uvicorn app:app --host 0.0.0.0 --port $PORT`
4. **Environment Variables:** Set any allowed origins (e.g., `FRONTEND_URL=https://your-app.vercel.app`) and keep secrets out of Git.
5. **Configure CORS:** Allow requests from your Vercel domain (and `http://localhost:3000` for local testing) in your Python backend CORS middleware.
6. **Connect Frontend to Backend:**
   - In your frontend code, call `import.meta.env.VITE_API_URL + "/predict"` instead of local `predictPrice()`.
   - Set `VITE_API_URL=https://your-render-service.onrender.com` in **Vercel → Project Settings → Environment Variables**, then redeploy Vercel.
7. **Test the API:** Send a `POST` request to your Render URL `/predict` endpoint or test via the deployed Vercel UI.

---

## Automatic Deployments

Both Vercel and Render support Git-based continuous deployment:
- Pushing new commits to your connected branch (`main`) automatically rebuilds and redeploys your live site/service.
- Remember that this project also syncs with **Lovable** via `main` (see `AGENTS.md`), so avoid force-pushing or rewriting published Git history.

## Free-Tier Limitations

- **Render Free Web Services:** Automatically spin down after ~15 minutes of inactivity. The first request after sleep can take 30–60+ seconds (cold start). Free instances also have limited RAM/CPU (512 MB RAM) and monthly active hours.
- **Vercel Hobby Plan:** Intended for non-commercial/personal projects with serverless execution timeout and bandwidth caps.
- **Static / Edge Advantage:** Because the *current* project computes predictions directly from `src/lib/model.json` without a separate Python server, it avoids Render cold-start latency entirely!
