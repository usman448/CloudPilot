# CloudPilot Backend

Node.js + Express + TypeScript + PostgreSQL (Prisma) + Zod. Auth = server-side sessions in an **HttpOnly** cookie, passwords hashed with **bcrypt**, role-based access (Admin / Developer / Viewer).

> **Simulation notice:** deployments, the pipeline and monitoring metrics are **simulated** (see `src/services/executor.ts` and `monitoring.ts`). Nothing is deployed to AWS or GitHub. `PipelineExecutor` is the seam where real GitHub Actions / AWS code can be plugged in later.

## Run locally

Requirements: Node 20+, PostgreSQL 14+ (or Docker).

```bash
# 1. Database (Docker) – or use your own PostgreSQL and edit DATABASE_URL
docker compose up -d db            # from the project root (cloudpilot/)

# 2. Backend
cd backend
cp .env.example .env
npm install
npx prisma migrate dev --name init # creates tables + the first migration (commit prisma/migrations afterwards)
npm run db:seed                    # demo users, projects, deployments, logs, metrics
npm run dev                        # API on http://localhost:4000

# 3. Frontend (second terminal, from cloudpilot/)
npm install
npm run dev                        # http://localhost:5173 (Vite proxies /api to :4000)
```

Everything in Docker (db + api): `docker compose up --build` (the container uses `prisma db push`), then `docker compose exec api npx tsx prisma/seed.ts`.

Checks: `npm run typecheck` · `npm run build` · `curl http://localhost:4000/api/health`

## Demo logins (seed only – local development)

| Role      | Email               | Password          |
|-----------|---------------------|-------------------|
| Admin     | usman@company.com   | Admin@12345       |
| Developer | sara@company.com    | Developer@12345   |
| Developer | ali@company.com     | Developer@12345   |
| Viewer    | viewer@company.com  | Viewer@12345      |

`hina@company.com` is an *Invited* member (no password until the invitation is accepted).

## Permissions

| Action | Admin | Developer | Viewer |
|---|:-:|:-:|:-:|
| View everything (projects, deployments, logs, monitoring, alerts, team, settings) | ✓ | ✓ | ✓ |
| Create/edit projects, deploy, rollback, edit environment hosts | ✓ | ✓ | – |
| Delete projects, manage team, change settings | ✓ | – | – |
| Mark alerts read/unread, refresh monitoring | ✓ | ✓ | ✓ (personal notification state, no infra change) |

## Security notes
- Session token is random (32 bytes), only its SHA-256 is stored; cookie is `HttpOnly`, `SameSite=Lax`, `Secure` when `COOKIE_SECURE=true` (set it behind HTTPS).
- CSRF: SameSite + `Origin` allow-list check on all non-GET requests (`CORS_ORIGIN`).
- Login/invite endpoints are rate limited; helmet headers; JSON body limit 100 kb; Zod validation on all bodies/queries.
- No secrets are returned to the browser. `/settings` stores only non-secret values; keep AWS/GitHub credentials in server env vars.
- The seed refuses to run when `NODE_ENV=production` unless `ALLOW_DEMO_SEED=true`.

## API (all under `/api`, JSON; errors are `{ "error": { "message", "details?" } }`)

Auth (public): `GET /auth/config` · `POST /auth/register {name,email,password}` (201, signs in; first account = Admin, others Viewer; 403 when `ALLOW_SIGNUP=false`; 409 if e-mail exists) · `POST /auth/login {email,password,remember}` · `POST /auth/logout` · `GET /auth/me` (session) · `POST /auth/accept-invite {token,password}` · `POST /auth/forgot-password {email}` · `POST /auth/reset-password {token,password}`

Passwords: 8-72 characters with a letter and a number (bcrypt ignores everything after 72 bytes). Each auth endpoint group has its own rate limiter.

Everything below requires a session cookie.

| Method & path | Role | Description |
|---|---|---|
| `GET /health` (public) | – | Liveness + DB check |
| `GET /dashboard` | any | Stats, 14-day success rate, app health, recent deployments/alerts |
| `GET /projects` · `GET /projects/:id` | any | List / details (+deployments, activity) |
| `POST /projects` | Dev+ | `{name, description?, repoUrl, branch?, environment}` |
| `PATCH /projects/:id` | Dev+ | Partial update |
| `DELETE /projects/:id` | Admin | Delete (409 if a deployment is running) |
| `GET /environments` · `GET /projects/:id/environments` | any | Development / Staging / Production per project |
| `PATCH /projects/:id/environments/:env` | Dev+ | `{host}` |
| `POST /projects/:id/deploy` · `POST /deployments` | Dev+ | `{environment?, simulateFailure?}` → **202**, creates a Queued deployment and starts the simulated pipeline |
| `GET /deployments?projectId&environment&status&limit` | any | History |
| `GET /deployments/:id` (`dep-2841` or `2841`) | any | `{deployment, steps[], logs[]}` – poll this for progress |
| `POST /deployments/:id/rollback` | Dev+ | New `Rollback` deployment restoring the previous successful release (history kept; `rollbackToId` links it) |
| `GET /monitoring?projectId&environment` | any | CPU/memory/disk/response/uptime, series, 60 health checks |
| `POST /monitoring/refresh` | any | Record a fresh simulated sample (throttled 10 s) |
| `GET /monitoring/history?hours=6` | any | Raw historical samples |
| `GET /logs?projectId&environment&deploymentId&level&q&from&to&limit` | any | Persistent logs, newest first |
| `GET /alerts?read&severity` | any | Alerts |
| `PATCH /alerts/:id/read {read?: boolean}` · `POST /alerts/read-all` | any | Mark read / unread |
| `GET /team` | any | Members (Active + Invited) |
| `POST /team/invitations {name,email,role}` | Admin | Creates Invited member (no e-mail sent; token returned/logged in non-production) |
| `PATCH /team/:id {role}` · `DELETE /team/:id` | Admin | Last Admin cannot be demoted/removed |
| `GET /settings` · `PUT /settings` | any / Admin | Workspace settings |

### Pipeline
`Queued → Running → Successful | Failed`. 8 stored steps (Code Checkout … Health Check), logs written per step. Random failures use `PIPELINE_FAILURE_RATE`; send `simulateFailure: true` to force one. A failed deploy that breaks the environment raises alerts, marks it Unhealthy and — if the *Auto rollback* setting is on — starts a rollback automatically. Only one active deployment per project + environment (409 otherwise). Runs interrupted by a server restart are marked Failed on boot.

## Limitations / next steps
- Migrations: run `npx prisma migrate dev --name init` once and commit `prisma/migrations`; use `npm run prisma:deploy` in production.
- Pipeline runs in the API process (fine for a demo); use a job queue + real executor for production.
- Invitation e-mail, 2FA enforcement (setting is stored only) and real AWS/GitHub integration are not implemented.

## REAL deployments with Docker (`EXECUTOR=docker`)

Needs on the machine running the API: **git**, **Docker (daemon running)**, and a **`Dockerfile` in the repo root** of every project.

1. In `backend/.env` set `EXECUTOR=docker` and restart `npm run dev`. (Private repos: also set `GITHUB_TOKEN`, a read-only fine-grained token.)
2. Start with an empty workspace instead of demo data:
   ```powershell
   $env:INIT_ADMIN_EMAIL="you@example.com"; $env:INIT_ADMIN_PASSWORD="a-long-password"; $env:INIT_ADMIN_NAME="Your Name"
   npm run db:init
   ```
   (Use a fresh database, or `npx prisma migrate reset` first, to get rid of the seeded demo data.)
3. Add a project: repo as `github.com/owner/repo`, the real branch. Open it → **Deploy settings**: *container port* (port your app listens on inside Docker), *host port* (a free port here, e.g. 8081), *health endpoint* (a URL that returns 200), env vars.
4. **Deploy now**. Steps: git clone → docker build → (optional push) → `docker run` on the host port → HTTP health check. Logs stream into the deployment page. Open the app at `http://localhost:<host port>`.
5. **Rollback** re-runs the previous successful image (it must still exist locally or in your registry). Failed deploys can auto-rollback (Settings → Auto rollback).
6. Monitoring shows real `docker stats` CPU/memory, response time of the health URL, and host disk usage.

Steps 2–4 of the pipeline ("Install", "Tests", "Build") happen inside your Dockerfile; CloudPilot does not run tests itself yet. Deploying to an AWS EC2 server needs a new executor (SSH + docker on the server); the `PipelineExecutor` interface in `src/services/executor.ts` is where it plugs in.

### Example Dockerfiles
Node/Express API (listens on 3000):
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```
Vite/React frontend (served by nginx on 80, set *container port* = 80):
```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```
A project split into frontend and backend repos = two CloudPilot projects with different host ports.

Security: only deploy repos you trust (a Dockerfile runs arbitrary code on your machine). Commands run without a shell and repo/branch/env-var names are validated.

## E-mail (EmailJS) – invitations and password reset

Invitations (`Team → Add member`) and "Forgot password?" send real e-mails through EmailJS, called from the server.

1. EmailJS dashboard → **Email Services**: your service ID (e.g. `cloudpilot_123`).
2. **Email Templates → Create**: *To email* = `{{to_email}}`, *Subject* = `{{subject}}`, and a body such as:
   ```
   Hi {{to_name}},

   {{message}}

   {{action_label}}: {{action_link}}

   — {{workspace}}
   ```
3. **Account → General**: copy the *Public Key*. **Account → Security**: copy/create the *Private Key* and turn on **"Allow EmailJS API for non-browser applications"** (without this the server's requests get a 403).
4. In `backend/.env`:
   ```
   APP_URL=http://localhost:5173
   EMAILJS_SERVICE_ID=cloudpilot_123
   EMAILJS_TEMPLATE_ID=template_xxxxx
   EMAILJS_PUBLIC_KEY=...
   EMAILJS_PRIVATE_KEY=...
   ```
   Restart the API. If these are missing, nothing breaks: the link is printed in the API console instead (development) and the UI says the e-mail was not sent.

Flow: Admin invites → member gets an e-mail → `/accept-invite?token=…` (choose password, signed in) · Forgot password → e-mail → `/reset-password?token=…` (all sessions are signed out). Links: invite 7 days, reset 1 hour; only hashes of tokens are stored. Free EmailJS plan = 200 e-mails/month.

New endpoints: `POST /auth/forgot-password {email}` · `POST /auth/reset-password {token,password}` · `POST /team/:id/resend-invite` (Admin).

## Real e-mail (invitations + password reset) with EmailJS

The server sends mail through EmailJS's REST API, so keys never reach the browser. One-time setup:
1. EmailJS -> **Email Services** -> add your Gmail/Outlook -> copy the **Service ID**.
2. **Email Templates** -> new template -> paste `backend/emailjs-template.html`; in Settings set To Email = `{{to_email}}`, Subject = `{{subject}}` -> copy the **Template ID**.
3. **Account -> General** -> **Public Key**. **Account -> Security** -> **Private Key**, and switch ON *"Allow EmailJS API for non-browser applications"* (without it every send fails with 403).
4. Put the four values in `backend/.env` (`EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`) and set `APP_URL` to the address people open (e.g. `http://localhost:5173`; links inside the e-mail use it).
5. Restart the backend: it prints `E-mail: EmailJS configured`. Test: `npm run mail:test -- you@example.com`.

If a send fails, the console shows `[mail] EmailJS responded ...` plus what to fix. The forgot-password page always answers the same way on purpose (so nobody can discover which e-mails have accounts); the real error is only in the server console.
