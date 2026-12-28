# CloudPilot frontend

React + TypeScript + Vite + Tailwind + React Router + Recharts + Sonner + Lucide.
The app talks to the real API in `backend/` (see below). Pages: Log in, Sign up, Forgot password, Accept invite / Reset password, then the dashboard screens.

    npm install
    npm run dev          # http://localhost:5173
    npm run typecheck
    npm run build

Status: **All 11 phases complete.**

## Phase 11 results
- `tsc --noEmit`: 0 errors. `vite build`: succeeds.
- Fixed: `tsconfig.json` was missing Node types (`vite.config.ts` failed to type-check) -> added `@types/node`.
- Fixed: `--hero-bg` and `--login-panel-bg` ended with a bare colour, which is invalid inside `background-image`,
  so the light-theme hero banner had no background (white text on near-white). Now ends with `linear-gradient(c, c)`.
- Browser-tested all routes in Light + Dark (+ mobile 390px): no console errors, no horizontal overflow,
  search/filters/modals/rollback/mark-read/theme persistence all work.

## Connecting a real backend later
Replace the function bodies in `src/services/*.ts` with `fetch('/api/...')` calls. Pages/components don't change.

---

## Backend (full-stack mode)

The frontend now talks to a real API (`backend/`) instead of mock data. See **`backend/README.md`** for setup, demo logins and API docs.
Quick start: `docker compose up -d db` → `cd backend && cp .env.example .env && npm install && npx prisma migrate dev --name init && npm run db:seed && npm run dev` → in another terminal `npm install && npm run dev`.

## Sign up / log in (v2)
- `/login`, `/signup`, `/forgot-password`, `/accept-invite?token=`, `/reset-password?token=`.
- **First account ever created becomes Admin.** Later sign-ups start as **Viewer** (read-only) until an Admin changes the role in *Team*.
- Invite-only mode: set `ALLOW_SIGNUP=false` in `backend/.env`; the "Create account" link disappears and `/signup` shows a closed notice.
- Password rule (enforced by server AND form): 8-72 characters, at least one letter and one number.
- Styling: frosted-glass panels over an animated aurora, mouse-follow light on cards, hover lift/shine on buttons and cards, staggered page entrance. All motion switches off for people with "reduce motion" enabled. Everything is driven by tokens in `src/styles/index.css` (`--glass-*`, `--aurora-*`).
