# CodeVerse Production Preview & Release Handoff Guide

This guide covers building, configuring, verifying, operating, and rolling back the 62-level CodeVerse application in production-preview mode without launching Vite or a local development MongoDB binary.

---

## 1. Build, Startup, Readiness & Shutdown Commands

| Step | Command | Purpose |
| :--- | :--- | :--- |
| **1. Install locked dependencies** | `npm ci` | Clean-installs root, `backend`, and `frontend` workspaces from `package-lock.json`. |
| **2. Build frontend bundle** | `npm run build:frontend` | Builds optimized static assets into `frontend/dist/`. |
| **3. Optional topic seed** | `npm run seed:backend -- --force` | Optional explicit seed for `/api/topics` on a brand-new database (`--force` required in production; campaign levels 1–62 load from application code). |
| **4. Start production server** | `npm run start:prod` | Runs `scripts/start-prod.mjs` (`NODE_ENV=production`), validates production config and external replica set, and serves both `frontend/dist` and `/api/*` on `PORT`. |
| **5. Verify readiness** | `npm run healthcheck -- --verify-origin` | Polls `/api/health` (`status: "ok"`, `database: "connected"`, `transactions: true`), checks `GET /` serves HTML, and checks unmapped `/api/*` routes return JSON `404`. |
| **6. Graceful shutdown** | Send `SIGTERM` or `SIGINT` (`Ctrl+C`) | Closes idle/active HTTP connections via `server.close()` and disconnects Mongoose cleanly before exit. |

### Same-Origin Routing Behavior
- `/api/health`, `/api/auth/*`, `/api/topics/*`, `/api/game/*`, `/api/leaderboard/*`, `/api/ai/*`, and `/api/guilds/*` are handled first by Express.
- Any unmapped `/api/*` path returns structured `404` JSON (`ROUTE_NOT_FOUND`), never `index.html`.
- `/assets/*` hashed Vite assets are served with `Cache-Control: public, max-age=31536000, immutable`; missing files under `/assets/*` return `404`.
- All other non-`/api` `GET`/`HEAD` browser routes (`/`, `/play`, `/dashboard`, `/login`, `/signup`, `/leaderboard`, `/guilds`, `/mentor`, `/profile`) return `frontend/dist/index.html` with `Cache-Control: no-store, no-cache, must-revalidate` so browser refreshes preserve deep routes cleanly.

---

## 2. Environment-Variable Reference (No Secrets Committed)

Configure environment variables via your hosting platform's secret store (recommended) or an untracked `backend/.env` file (`NODE_ENV=production` is automatically enforced by `npm run start:prod`). Process environment variables take precedence over `backend/.env`.

| Variable | Required | Production Default / Rule | Description |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | Auto (`start:prod`) | `production` | Set to `production` by `scripts/start-prod.mjs`. |
| `PORT` | Optional | `5000` | HTTP port bound by Express (`1`–`65535`). Override via deployment `PORT`. |
| `MONGODB_URI` | **Yes** | Required (`mongodb+srv://...` or `mongodb://...?replicaSet=...`) | External MongoDB replica-set connection string. Startup fails fast if missing, malformed, unreachable, or not replica-set transaction-capable. |
| `JWT_SECRET` | **Yes** | Required (`>= 32` chars, non-dev) | Cryptographic signing secret for session JWTs. Startup aborts if missing, under 32 chars, or containing dev secret defaults. Generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. |
| `JWT_EXPIRES_IN` | Optional | `24h` | JWT expiry window passed to `jsonwebtoken`. |
| `CORS_ORIGIN` | Recommended | Comma-separated origin allowlist (`http://localhost:5173` fallback) | Additional browser origins permitted for cross-origin API calls (no wildcards `*`). Same-origin browser requests matching `Host` and protocol are permitted automatically. |
| `TRUST_PROXY` | Recommended (behind TLS proxy) | `false` (`true`, hop count like `1`, or `loopback`/`linklocal`/`uniquelocal`) | Set to `1` behind a single reverse proxy (Nginx, Caddy, Cloudflare, Render, Railway, Fly) so `req.ip` (rate limiting) and `X-Forwarded-Proto` (`req.secure`) work accurately. |
| `COOKIE_SECURE` | Optional | `true` in production (`true` \| `false` \| `auto`) | Keeps `token` HTTP-only cookie restricted to HTTPS. Use `true` behind HTTPS/TLS proxies with `TRUST_PROXY=1` (or `auto`). Use `false` **only** for temporary local plain-HTTP testing. |
| `COOKIE_SAME_SITE` | Optional | `strict` in production (`strict` \| `lax` \| `none`) | Cookie CSRF defense attribute. `none` requires `COOKIE_SECURE=true`. |
| `SERVE_FRONTEND` | Optional | `true` in production (`true` \| `false`) | Controls same-origin serving of built `frontend/dist`. Set `false` only if serving frontend from a separate CDN/static host (and configure `CORS_ORIGIN` + `VITE_API_BASE_URL`). |
| `LLM_API_KEY` | Optional | Unset | Optional external LLM key for AI Flight Mentor. When omitted or timed out, Mentor automatically falls back to built-in deterministic level guidance. |
| `LLM_API_URL` | Optional | Gemini Flash endpoint | Must be `http://` or `https://` if set. |
| `LLM_MODEL` | Optional | `gemini-1.5-flash` | Model identifier sent when `LLM_API_KEY` is configured. |
| `LLM_TIMEOUT_MS` | Optional | `8000` (`1000`–`30000`) | Bounded external LLM request timeout before falling back. |
| `VITE_API_BASE_URL` | Build-time (Frontend) | `/api` | Keep `/api` for same-origin builds so browsers talk to the same host serving `index.html`. |

### Security & Proxy Notes
- **HTTPS Cookies & Reverse Proxies:** Terminate TLS at your reverse proxy or platform load balancer, forward `Host`, `X-Forwarded-Proto`, and `X-Forwarded-For`, and set `TRUST_PROXY=1` and `COOKIE_SECURE=true` (or `auto`).
- **Rate Limits & CSRF:** `guestRateLimiter` (10 / 15m / IP), `mentorRateLimiter` (20 / min / player or IP), and `guildRateLimiter` (20 / min / player or IP) remain active and require `TRUST_PROXY` when running behind a proxy so players do not share one proxy IP. State-changing browser requests enforce `Origin` / `Referer` validation (`csrfProtection`).
- **Secret & Assessment Isolation:** `.env` files are excluded via `.gitignore`; database error logs redact Mongo credentials via `sanitizeMongoUri`; `frontend/dist` contains only client code (no server secrets, no `JWT_SECRET`, and no private `LEVEL_ASSESSMENTS` fixtures from `backend/src/services/assessmentService.js`).

---

## 3. Production vs Development Differences

| Aspect | Development (`npm start` / `start:local`) | Production Preview (`npm run build:frontend && npm run start:prod`) |
| :--- | :--- | :--- |
| **Processes** | Launcher spawns managed `mongod` + backend + Vite dev server (`5173`). | Single Express Node process (`backend/src/server.js`) on `PORT`. No Vite; no local dev `mongod`. |
| **Database** | Managed `.local-db` replica set (`27017`); degraded mode permitted if DB unavailable. | External MongoDB replica set required; startup **fails fast** if unreachable or not transaction-capable (`canUseTransactions()`). |
| **Frontend Delivery** | Vite HMR server with `/api` proxy. | Express serves immutable hashed `/assets/*` and `no-store` `index.html` from `frontend/dist/`. |
| **Secrets & Cookies** | Default dev JWT secret fallback allowed; `COOKIE_SECURE=false`, `COOKIE_SAME_SITE=lax`. | Custom `JWT_SECRET` (`>= 32` chars) required; `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=strict` defaults. |
| **Seeding** | Manual or automated test seeding. | Automatic topic seeding is blocked in production unless invoked explicitly with `--force`. |

---

## 4. Database Requirements, Backup & Restore

- **Topology Requirement:** MongoDB **6.0+** or **7.x** configured as a **Replica Set** (or Atlas cluster with `mongodb+srv://`), because level rewards (`CampaignProgress` + `User`) and guild memberships use multi-document ACID transactions.
- **Health Signal:** `GET /api/health` must return `"database": "connected"` and `"transactions": true`.

### Logical Backup (`mongodump`)
```bash
# Run from a trusted operations host with MongoDB Database Tools installed (URI read from secret store)
mongodump --uri="$MONGODB_URI" --oplog --gzip --archive="codeverse-backup-$(date +%Y%m%d-%H%M%S).archive.gz"
```

### Restore Verification & Execution (`mongorestore`)
1. Always test restore first against an **isolated staging database/URI** before touching production data.
2. Stop incoming production writes (scale app down / maintenance mode) before restoring over a live database.
```bash
# Example isolated dry-run restore into a separate verification namespace or cluster:
mongorestore --uri="$STAGING_MONGODB_URI" --gzip --archive="codeverse-backup-YYYYMMDD-HHMMSS.archive.gz" --oplogReplay --drop
```
3. After restore, run `npm run healthcheck -- --verify-origin` and spot-check user counts, `campaignprogresses`, and `guilds`.

---

## 5. Deployment & Rollback Checklist

### Pre-Deployment Checklist
1. Ensure clean build on target commit: `npm ci && npm run verify`.
2. Confirm hosting target environment variables are populated (`MONGODB_URI`, strong unique `JWT_SECRET`, `PORT`, `CORS_ORIGIN`, `TRUST_PROXY`, `COOKIE_SECURE`, `COOKIE_SAME_SITE`) and **not** committed to git.
3. Verify external MongoDB replica set health (`PRIMARY` available, network ACL/TLS configured) and take a fresh `mongodump` backup before changes.
4. Build frontend cleanly (`npm run build:frontend`) before starting/restarting (`npm run start:prod`).

### Post-Deployment Smoke Checks
1. Run `npm run healthcheck -- --url=https://<your-domain> --verify-origin` and confirm `"database": "connected"` and `"transactions": true`.
2. Load `/`, refresh `/play` and `/dashboard`, verify `/api/nonexistent` returns HTTP `404` JSON (`ROUTE_NOT_FOUND`).
3. Verify auth flow (guest/signup/login + session cookie persistence), run one level, inspect code preview, test Mentor guidance, and verify replay awards no duplicate currency.

### Rollback Procedure
1. Check out the previously verified git commit/tag (`git checkout <previous-known-good-ref>`).
2. Reinstall locked dependencies and rebuild frontend (`npm ci && npm run build:frontend`).
3. Restart `npm run start:prod` with unchanged `JWT_SECRET` (so existing user sessions remain valid) and verify `npm run healthcheck -- --verify-origin`.
4. Only restore from the pre-deploy `mongodump` archive if incompatible database mutations occurred (no destructive migrations exist in the current codebase).

---

## 6. Known Limitations Before Public Launch
- Real-browser checks verified end-to-end production serving, routing, auth/guest sessions, level execution/replay protection, code preview/download, and restart persistence using programmatic AST XML injection into Blockly.
- **Explicit confirmation still needed before public launch:**
  1. Advanced manual drag-and-drop and touch block assembly in Blockly across target desktop/mobile browsers.
  2. Full interactive walkthroughs across all secondary pages (`/dashboard`, `/leaderboard`, `/guilds`, `/mentor`, `/profile`, `/login`, `/signup`).
