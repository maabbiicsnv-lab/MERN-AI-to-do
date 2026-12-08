# Todo — MERN Stack (2026 edition)

A scalable, production-shaped todo app: **MongoDB Atlas · Express 5 · React 19 · Node 20+**, fully typed end-to-end.

## Stack & modern practices

| Layer | Tech | Notes |
|---|---|---|
| Database | **MongoDB Atlas** (cloud) | Mongoose 8, indexing, connection pooling, graceful shutdown |
| API | **Express 5** + **TypeScript (ESM)** | Layered architecture: routes → controllers → services → models |
| Validation | **Zod** | Env vars *and* request params/query/body, fail-fast at boot |
| Security | **helmet**, **CORS allowlist**, **rate limiting**, 100 kb JSON limit | |
| Frontend | **React 19** + **Vite 6** + **TypeScript** | Functional components, hooks, StrictMode |
| Styling | **Tailwind CSS v4** (`@tailwindcss/vite`) | CSS-first config, design tokens via `@theme` |
| Server state | **TanStack Query v5** | Caching, dedup, **optimistic updates** with rollback |
| Client state | **Zustand** | Lightweight UI/filter state |
| HTTP | **axios** instance | Base URL + response interceptor → normalized errors |

## Features (CRUD +)

- ✅ Create / list / read / update / delete todos
- ✅ Toggle complete (optimistic), inline edit (double-click), priority + due date
- ✅ Search, filter by status & priority, progress bar
- ✅ Validated env + request bodies, centralized error handler, 404 handler
- ✅ Pagination & filtering on the API (`?completed=true&priority=high&search=foo&sort=-createdAt&page=1&limit=50`)

## Project structure

```
todo-mern/
├── backend/                 # Express 5 + TS (ESM)
│   ├── scripts/seed.ts      # demo data seeder
│   └── src/
│       ├── config/          # env (zod-validated) + mongoose connection
│       ├── models/          # Mongoose schema (toJSON transform, indexes)
│       ├── validators/      # zod request schemas
│       ├── middleware/      # validate, rateLimiter, notFound, errorHandler
│       ├── services/        # business logic (DB) — no req/res here
│       ├── controllers/     # thin HTTP layer
│       ├── routes/          # /api/todos router
│       ├── app.ts           # express app factory (testable)
│       └── server.ts        # bootstrap + graceful shutdown
└── frontend/                # React 19 + Vite + Tailwind v4
    └── src/
        ├── lib/             # axios client, queryClient
        ├── hooks/useTodos.ts# TanStack Query hooks w/ optimistic updates
        ├── store/           # zustand filter store
        ├── components/      # TodoForm, FilterBar, TodoItem, TodoList…
        └── pages/TodoPage.tsx
```

## 1) Prerequisites

- Node.js ≥ 20
- A **MongoDB Atlas** cluster (free M0 tier works) — [atlas.mongodb.com](https://www.mongodb.com/atlas)
  - Atlas → **Connect → Drivers** → copy the connection string, e.g.
    `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/todoapp?retryWrites=true&w=majority`
  - Atlas → **Network Access** → allow your IP (or `0.0.0.0/0` for dev)
- ⚠️ URL-encode special characters in the password (`@` → `%40`, `#` → `%23`, …)

## 2) Configure the backend

```bash
cp backend/.env.example backend/.env
# edit backend/.env → set MONGODB_URI (and CLIENT_ORIGIN if needed)
```

## 3) Run (dev, hot reload both sides)

```bash
npm run install:all     # or: npm --prefix backend/frontend install
npm run dev:backend     # API → http://localhost:4000/api  (tsx watch)
npm run dev:frontend    # UI  → http://localhost:5173     (proxies /api → 4000)
```

Optional demo data:

```bash
npm --prefix backend run seed
```

## 4) API reference

Base URL: `/api/todos`

| Method | Path | Body / Query | Description |
|---|---|---|---|
| GET | `/api/health` | — | liveness probe |
| GET | `/api/todos` | `?completed=true&priority=high&search=x&sort=-createdAt&page=1&limit=50` | list (paginated) |
| POST | `/api/todos` | `{ title, priority?, dueDate?, completed? }` | create |
| GET | `/api/todos/:id` | — | fetch one |
| PATCH | `/api/todos/:id` | partial `{ title?, completed?, priority?, dueDate? }` | update |
| PATCH | `/api/todos/:id/toggle` | — | flip completed |
| DELETE | `/api/todos/:id` | — | delete (204) |

Errors: `{ success: false, error: { message, details? } }` with proper status codes (400 validation, 404 missing, 409 duplicate, 429 rate-limited).

## 5) Production build & deploy — FREE on Render

Verified locally: `npm run render:build` + `node backend/dist/server.js` serves the API **and** the built React app from one process (SPA fallback, JSON 404s for unknown `/api` routes, `/api/health` for Render's health check).

### Option A — one free Render Web Service (recommended, $0)

1. **Push to GitHub** (`.env` is gitignored — only `.env.example` goes up):
   ```bash
   git init && git add -A && git commit -m "MERN todo app"
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```
2. **Atlas check**: free Render egress IPs are not fixed → **Network Access must allow `0.0.0.0/0`** (or you'll get connection timeouts). Your DB password is then the only barrier — keep it strong.
3. Render Dashboard → **New → Blueprint** → pick the repo → Render reads `render.yaml` (build `npm run render:build`, start `npm run render:start`, health check `/api/health`).
4. When prompted, set the secret env var **`MONGODB_URI`** (Render injects `PORT` itself; don't set it). `NODE_ENV=production` is already in the blueprint.
5. Deploy → open `https://todo-mern-xxxx.onrender.com`. First hit after 15 min idle takes ~1 minute (free tier spins down; 750 free instance hours/month).

### Option B — split hosting (frontend on a CDN, zero cold starts)

- **Frontend**: Render **Static Site** (free) or Vercel / Netlify / Cloudflare Pages (free). Build: `npm run build --prefix frontend`, output: `frontend/dist`.
- **API**: same free Render Web Service (build/start from `backend/`: `npm ci && tsc` / `node dist/server.js`).
- Point the frontend at the API with a rewrite (e.g. Vercel `vercel.json`: `{ "rewrites": [{ "source": "/api/:path*", "destination": "https://<api>.onrender.com/api/:path*" }] }`), or set `VITE_API_URL` if you switch `lib/api.ts` to it. Set `CLIENT_ORIGIN=<frontend-url>` on the API.

### Don't use Render's free Postgres for this app
Free Postgres expires after 30 days (+14-day grace, then deleted). **Keep MongoDB Atlas M0** — free forever.

### Free-tier reality check
- 512 MB RAM, 1 instance, spins down after 15 min idle (~1 min wake), 750 h/month, ~5 GB outbound bandwidth — fine for a demo/portfolio, **not** for real production SLAs.
- Upgrade path: Render Starter (~$7) + Atlas M10, or any container host (Fly.io, Railway) with the same `render:build`/`render:start` scripts.

## Scalability notes

- Stateless API → horizontal scaling behind a load balancer (sticky sessions not required)
- `maxPoolSize` connection pool in mongoose, `trust proxy` set for PaaS
- Indexes on `completed`, `priority`, `createdAt` for list queries
- Optimistic UI + server cache (React Query) minimizes refetch storms
- Rate limiting & payload caps protect the API; swap in Redis-backed store for multi-instance limiting
- Path to multi-tenant: add `userId` to the schema + JWT auth middleware, no architectural change
