# GridForge AI — Standalone Vercel Deployment (`deploy-web`)

Self-contained folder bundling the React/Vite Web Portal frontend and the FastAPI
Portal/Mobile API (`/api/v1/*` and `/api/v1/mobile/*`) connected to Supabase PostgreSQL.

## Deploy to Vercel

1. Import the `GridForge-AI` repository in Vercel.
2. Set **Root Directory** to `deploy-web`.
3. Add **Environment Variables**:
   - `GRIDFORGE_CLOUD_DATABASE_URL` — Supabase Session Pooler URI (from `.env.local`)
   - `GRIDFORGE_WEB_ORIGIN` — your deployed Vercel HTTPS URL, e.g. `https://your-app.vercel.app` (no trailing slash)
4. Click **Deploy**.

## Refresh from Monorepo

After editing `apps/web` or `cloud/`, regenerate this folder from the repo root:

```sh
uv run python -m scripts.sync_deploy_web
```
