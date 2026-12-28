# CloudPilot v2: audit notes and what changed

## 1. Added
- **Sign up** page + `POST /api/auth/register` (+ `GET /api/auth/config`, `ALLOW_SIGNUP` switch). First account = Admin, others = Viewer.
- **Forgot password** page (before: a button on login that needed the email box filled first), with resend countdown.
- Rebuilt **Log in**, **Accept invite**, **Reset password** on one shared glass layout (`components/auth/*`): show/hide password, Caps Lock warning, live password-strength meter, inline errors with focus on the first bad field, server-error banner, loading spinner on the button.
- **Styling (whole app):** glass cards/sidebar/topbar/menus/modals/inputs/buttons, animated aurora background + film grain, mouse-follow spotlight on cards, hover lift + shine sweep on buttons, animated pipeline diagram, staggered page entrance, shimmer skeletons, glowing toggles, animated progress bars. Light and dark theme both done. `prefers-reduced-motion` turns animation off.

## 2. Problems found and fixed
| # | Problem | Fix |
|---|---|---|
| 1 | Login form was **pre-filled** with `usman@company.com` / `password123`; that password never existed (seed is `Admin@12345`), so the first click always failed. | Fields start empty. |
| 2 | "Request access" only showed a toast; no way to create an account. | Real sign-up flow. |
| 3 | Password max was **200** but bcrypt silently ignores everything after **72 bytes**. | Limit is 72 on register/invite/reset, and the form says so. |
| 4 | Password rule was only "8 characters" (`aaaaaaaa` was fine). | Needs a letter + a number; same rule on server and form. |
| 5 | One rate limiter was **shared** by login, invite, forgot and reset, so clicking "forgot password" could lock you out of login. | Separate limiter per group. |
| 6 | Reset/invite page had no strength hint, no show/hide, errors not tied to fields. | New shared form. |
| 7 | The whole app was **one 742 kB JS file**. | Pages load on demand: main file is now ~94 kB (React and charts in separate cached files). |
| 8 | `backend/.env.example` was mentioned in both READMEs but **did not exist**. | Created (secrets left blank). |
| 9 | README said "Login accepts any non-empty email + password" and `team.ts` said "No e-mail is sent (simulated)"; both stale. | Updated. |
| 10 | Dropdowns inside cards would be covered by the next card once cards became glass layers. | `:has([data-dropdown-panel])` raises the active card. |
| 11 | Google Fonts are loaded from the internet (app looks different offline). | Not changed (see "Still open"). |

## 3. Still open (your decision)
- **SECURITY: `backend/.env` contains your real EmailJS *private key* (and it is inside the zip you shared).** Treat it as leaked: EmailJS dashboard -> Account -> Security -> regenerate the private key, put the new one in `.env`, and never zip/share `.env` or commit it (it is already in `.gitignore`).
- Anyone can sign up as Viewer while `ALLOW_SIGNUP=true`. Viewers can read projects, deployments, logs and the team list. For a private workspace set `ALLOW_SIGNUP=false`.
- No e-mail verification on sign-up (EmailJS is already wired, so this is a good next step).
- No "log out of all devices" button, no 2FA (Settings has a "Require two-factor" toggle but it does nothing yet).
- `EXECUTOR=docker` in `.env` makes deployments really run `git clone` + `docker build` on your machine. Switch to `simulated` for demos.
- Fonts: for offline use, install `@fontsource/inter` and `@fontsource/playfair-display` instead of the Google link in `index.html`.

## 4. How to run (unchanged)
`docker compose up -d db` -> `cd backend && npm install && npx prisma migrate dev && npm run db:seed && npm run dev` -> in `cloudpilot/`: `npm install && npm run dev`.
Delete your old `node_modules` first: the ones in the zip were built for Windows only.

## 5. Update (light theme, monitoring label, real e-mail)
- **Light theme** restyled to the reference dashboard: warm cream cards with soft borders, dark-green feature cards, blush active menu pill, round icon buttons, search pill with magnifier, serif greeting, pastel quick-action tiles, profile card + tip card in the sidebar. Dark theme keeps the glass look.
- **Monitoring** said "simulated data" even with `EXECUTOR=docker`. The numbers ARE real in that mode (docker stats, HTTP probe, host disk). The label now says "live data". Wording that said "(simulated)" on deploy/rollback toasts was removed.
- **E-mail**: `npm run mail:test -- you@example.com` sends one test mail; the backend prints at start whether EmailJS is configured; EmailJS errors now say exactly what to fix; `backend/emailjs-template.html` is a ready branded template; full setup steps are in `backend/README.md` -> "Real e-mail".
- Forgot password: `/forgot-password` (already linked from the login page).
