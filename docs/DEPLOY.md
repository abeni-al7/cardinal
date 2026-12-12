# Deploying

## Database (Neon)

1. Create a project (Cardinal uses `cardinal`, aws-eu-central-1, project `bold-bird-81137963`).
2. As the owner, run `docs/schema.sql`.
3. Create a role `cardinal_api` with read_write access to `public` on `neondb`. It can read and write rows but cannot create or drop tables.
4. Use the pooled connection string for that role as `DATABASE_URL`.

## Share server (Render)

A Docker web service from this repository: context `projects/cardinal/server`, Dockerfile `projects/cardinal/server/Dockerfile`, Frankfurt.

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | the `cardinal_api` pooled connection string |
| `ALLOWED_ORIGINS` | `https://cardinal-metrics.vercel.app` (space or comma separated) |
| `TRUSTED_PROXY_HOPS` | `1` (Render's proxy appends one address to `X-Forwarded-For`) |
| `TTL_DAYS` | optional, default 30 |
| `SHARES_PER_HOUR` | optional, default 20 |
| `READS_PER_MINUTE` | optional, default 120 |
| `MAX_BODY_KB` | optional, default 2560 (shared pages can hold up to 20,000 series) |

Without `DATABASE_URL` the server keeps links in memory, which is how it runs locally and in tests.

## Page (Vercel)

The web package imports the core from the workspace, so build locally and deploy the output:

```sh
cd projects/cardinal/web
VITE_CARDINAL_API=https://cardinal-api-j2dd.onrender.com npm run build
cp vercel.json dist/
cd dist && vercel deploy --prod --yes --name cardinal-metrics
```

`vercel.json` rewrites `/s/:id` to the page and sets a Content Security Policy whose `connect-src` names the share server and Gemini. Change both if the server moves.

The hosted share server is `cardinal-api` on Render (Frankfurt, free plan) at `https://cardinal-api-j2dd.onrender.com`, health at `/api/health`. On the free plan it sleeps when idle, so the first share after a quiet spell takes about half a minute.
