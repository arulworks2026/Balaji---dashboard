# Balaji & Co — Internal Dashboards (Full Stack)

A standalone full-stack app containing **only** the Admin and Employee dashboards (plus the backend they need), extracted from the original `balaji-prod-01` monorepo. No public website, no marketing pages, no customer-facing content.

```
balaji -- dashboards/
├── frontend/         # Next.js 14 (App Router) — admin + employee dashboards
├── backend/          # Express 4 + TypeScript + Mongoose 8 (MongoDB)
├── docker-compose.yml  # MongoDB 7
├── package.json      # Root scripts (concurrently runs frontend + backend)
└── README.md
```

---

## Tech stack

### Frontend (`frontend/`)
| Layer | Library | Version |
|---|---|---|
| Framework | Next.js (App Router) | `14.2.0` |
| UI runtime | React | `^18.2.0` |
| Server data | `@tanstack/react-query` | `^5.90.17` |
| HTTP | `axios` | `^1.6.2` |
| Forms | `react-hook-form` | `^7.48.2` |
| Toasts | `react-hot-toast` | `^2.4.1` |
| Icons | `lucide-react` | `^0.468.0` |
| Dates | `date-fns` | `^2.30.0` |
| PDF | `jspdf`, `jspdf-autotable` | `^2.5.1`, `^3.8.3` |
| Styling | Tailwind CSS | `^3.3.5` |
| Auth | JWT in `localStorage` via custom `AuthContext` | — |

### Backend (`backend/`)
| Layer | Library | Version |
|---|---|---|
| Runtime | Node 20+, TypeScript (ESM), `tsx` | `^5.3.3` / `^4.7.0` |
| Framework | Express | `^4.18.2` |
| DB / ORM | MongoDB 7 + Mongoose | `^8.1.0` |
| Auth | `jsonwebtoken` + `bcryptjs` | `^9.0.2` / `^2.4.3` |
| Security | `helmet`, `cors`, `express-rate-limit` | — |
| Validation | `express-validator` | `^7.0.1` |
| Uploads | `multer` + `multer-storage-cloudinary` | `^2.1.1` |
| File storage | Cloudinary (optional, for image uploads) | `^1.41.3` |

---

## Prerequisites

- **Node 20+** (`node --version`)
- **npm** (ships with Node)
- **Docker Desktop** (or any Docker engine + Docker Compose) — for the MongoDB container
- *(Optional)* A free [Cloudinary](https://cloudinary.com/console) account if you want image uploads in the showcase / CMS pages to work

---

## Setup — first time

```bash
# 1. Install dependencies (root tool + frontend + backend)
npm run install:all

# 2. Copy env files
cp backend/.env.example  backend/.env
cp frontend/.env.example frontend/.env.local
# Defaults are fine for local dev — backend points at mongo://localhost:27017,
# frontend points at the backend at http://localhost:3000.

# 3. Start MongoDB (in the background via docker-compose)
npm run db:up

# 4. Seed the database (creates default users + sample content)
npm run db:seed

# 5. Start both servers
npm run dev
```

After `npm run dev` you'll see two log streams:
- `[backend]`  → `http://localhost:3000` (Express API)
- `[frontend]` → `http://localhost:3001` (Next.js dashboards)

Open <http://localhost:3001> and you'll be redirected to the login page.

### Default login credentials (seeded by `npm run db:seed`)

| Role | Email | Password |
|---|---|---|
| **Admin** | `rahul@balaji-co.com` | `admin@123` |
| **Employee** | `employee@balaji-co.com` | `emp@123` |

> ⚠️ These are development-only defaults baked into `backend/src/scripts/seed.ts`. **Change them** (or set `SEED_ADMIN_PASSWORD` / `SEED_EMPLOYEE_PASSWORD` in `backend/.env`) before exposing this app to anyone else.
>
> To reset / force these creds on an existing database: `npm run db:reset-passwords`.

### What `npm run db:seed` inserts

- Admin user (`rahul@balaji-co.com` / `admin@123`)
- Employee user (`employee@balaji-co.com` / `emp@123`)
- `PageContent` documents for `home`, `solutions`, `contact` (the CMS targets for the admin's CMS editor pages)
- 4 sample `ShowcaseProject` documents (3 published, 1 draft)
- 5 sample `Lead` documents (mix of new / contacted / closed)

Seeding is idempotent — existing users / leads are skipped, page content and showcase are upserted by slug/page key.

---

## Folder structure

```
.
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx                   # Root HTML + <Providers>
│   │   │   ├── providers.tsx                # QueryClient + AuthProvider + Toaster
│   │   │   ├── page.tsx                     # `/` → redirect to /admin-login
│   │   │   ├── globals.css
│   │   │   ├── admin-login/page.tsx         # `/admin-login`
│   │   │   ├── admin-dashboard/             # All admin routes (table below)
│   │   │   └── employee-dashboard/          # All employee routes (table below)
│   │   ├── components/admin/                # Dashboard UI primitives
│   │   ├── context/AuthContext.tsx          # JWT auth state, role-based redirect
│   │   ├── hooks/                           # useDebounce, usePermissions
│   │   └── lib/
│   │       ├── admin/{client,services}.ts   # Axios instance + endpoint wrappers
│   │       ├── constants.ts
│   │       └── utils.ts
│   ├── public/                              # (empty)
│   ├── .env.example
│   ├── package.json
│   ├── next.config.mjs, tailwind.config.ts, postcss.config.js, tsconfig.json
│   └── README.md                            # Frontend-specific notes
│
├── backend/
│   ├── src/
│   │   ├── server.ts                        # Express entry
│   │   ├── config/{env,db}.ts               # Env + Mongo connect
│   │   ├── routes/                          # 10 route modules under /api/*
│   │   │   ├── auth.ts                      # /api/auth/{login,profile}
│   │   │   ├── dashboard.ts                 # /api/admin (metrics, employee-metrics)
│   │   │   ├── projects.ts                  # /api/admin/projects
│   │   │   ├── expenses.ts                  # /api/admin/expenses
│   │   │   ├── invoices.ts                  # /api/admin/invoices
│   │   │   ├── leads.ts                     # /api/leads (+ submit, webhook)
│   │   │   ├── page-content.ts              # /api/page-content
│   │   │   ├── showcase-projects.ts         # /api/showcase-projects
│   │   │   ├── download.ts                  # /api/admin/download
│   │   │   └── upload.ts                    # /api/upload (Cloudinary)
│   │   ├── middleware/                      # auth, requireRole, errorHandler, upload, webhookAuth
│   │   ├── models/                          # User, Project, Expense, Invoice, Lead, PageContent, ShowcaseProject, Counter
│   │   ├── validators/                      # express-validator chains per resource
│   │   └── scripts/
│   │       ├── seed.ts                      # `npm run db:seed`
│   │       ├── reset-passwords.ts           # `npm run db:reset-passwords`
│   │       └── migrate-*.ts                 # one-off data migrations (kept for reference)
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── docker-compose.yml                       # MongoDB 7
├── package.json                             # Root: concurrently dev, db:up, db:seed, etc.
├── .gitignore
└── README.md
```

---

## Auth & authorization

- **Login flow:** `POST /api/auth/login { email, password }` → `{ user, token, expiresIn }`. The frontend [AuthContext](frontend/src/context/AuthContext.tsx) stores `auth_token` and `auth_user` in `localStorage`.
- **Token format:** signed JWT, payload `{ id, email, role }`, expires per `JWT_EXPIRES_IN` (default `7d`).
- **Sending the token:** axios request interceptor in [frontend/src/lib/admin/client.ts](frontend/src/lib/admin/client.ts) attaches `Authorization: Bearer <token>` on every request.
- **Backend verification:** [`authMiddleware`](backend/src/middleware/auth.ts) decodes the JWT and attaches `req.user`. Most admin routes additionally use [`requireRole`](backend/src/middleware/requireRole.ts) to enforce `role === 'admin'`. Employee-tier endpoints accept either role (`requireRole('admin', 'employee')`).
- **Frontend route guards:**
  - `/admin-dashboard/layout.tsx` bounces unauthenticated visitors to `/admin-login` and employees to `/employee-dashboard`.
  - `/employee-dashboard/layout.tsx` does the symmetric guard.
- **401 handling:** axios response interceptor clears localStorage and forces a redirect to `/admin-login`.

---

## Admin Dashboard

**Mount:** `http://localhost:3001/admin-dashboard/*` — requires `role: 'admin'`.

### Landing page — `/admin-dashboard` ([page.tsx](frontend/src/app/admin-dashboard/page.tsx))
- **Total Leads** stat card (with 7-day delta)
- **New Leads** stat card
- **Contacted** stat card
- **Contact Rate** stat card (with closed-count footer)
- **Quick Actions:** New Project · View Leads
- **Recent Leads** list (status badges, polled every 30 s via `GET /api/admin`)

### Routes
| Path | Description |
|---|---|
| `/admin-dashboard` | Overview metrics + recent leads |
| `/admin-dashboard/leads` | List/filter; update status; edit notes; delete |
| `/admin-dashboard/projects` | List/search projects; status filter |
| `/admin-dashboard/projects/new` | Create project |
| `/admin-dashboard/projects/[id]` | Detail (expenses, invoices, profit) |
| `/admin-dashboard/projects/[id]/edit` | Edit project |
| `/admin-dashboard/expenses` | **Payment Advice** — CRUD expense entries |
| `/admin-dashboard/invoices` | **Billing** — CRUD invoice entries |
| `/admin-dashboard/showcase` | Showcase project list (draft/published, featured, ordering) |
| `/admin-dashboard/showcase/new` | Create showcase project |
| `/admin-dashboard/showcase/[id]/edit` | Edit showcase project |
| `/admin-dashboard/pages/home` | CMS editor for the public Home page |
| `/admin-dashboard/pages/solutions` | CMS editor for the Solutions page |
| `/admin-dashboard/pages/contact` | CMS editor for the Contact page |
| `/admin-dashboard/download` | PDF financial report (jsPDF) — payment-advice + billing per company |

### CRUD matrix
| Resource | C | R | U | D |
|---|---|---|---|---|
| Projects | ✅ | ✅ | ✅ | ✅ |
| Leads | — | ✅ | ✅ (status/notes) | ✅ |
| Expenses | ✅ | ✅ | ✅ | ✅ |
| Invoices | ✅ | ✅ | ✅ | ✅ |
| Showcase | ✅ | ✅ | ✅ | ✅ |
| Page content (home/solutions/contact) | — | ✅ | ✅ | — |

### API endpoints called
- `POST /api/auth/login`, `GET /api/auth/profile`
- `GET /api/admin` (overview metrics), `GET /api/admin/employee-metrics`
- `GET|POST|PUT|DELETE /api/admin/projects[/:id]`
- `GET|POST|PUT|DELETE /api/admin/expenses[/:id]`, `GET /api/admin/expenses/project/:id/profit`
- `GET|POST|PUT|DELETE /api/admin/invoices[/:id]`, `GET /api/admin/invoices/project/:id/profit`
- `GET /api/leads`, `PATCH /api/leads/:id`, `DELETE /api/leads/:id`
- `GET /api/page-content/{home,solutions,contact}`, `PUT /api/page-content/admin/{home,solutions,contact}`
- `GET|POST|PUT|DELETE /api/showcase-projects[/admin][/:id]`
- `GET /api/admin/download/report?companyName=…`
- `POST /api/upload` (Cloudinary image uploads — used by showcase + CMS editors)

---

## Employee Dashboard

**Mount:** `http://localhost:3001/employee-dashboard/*` — requires `role: 'employee'`.

### Landing page — `/employee-dashboard` ([page.tsx](frontend/src/app/employee-dashboard/page.tsx))
- **Total Projects** stat card
- **Total Expenses** stat card
- **Total Invoices** stat card
- **Quick Actions:** New Project · New Expense · New Invoice

Metrics polled every 30 s via `GET /api/admin/employee-metrics`.

### Routes
| Path | Description |
|---|---|
| `/employee-dashboard` | Overview counts + quick actions |
| `/employee-dashboard/projects` | List projects |
| `/employee-dashboard/projects/new` | Create project |
| `/employee-dashboard/projects/[id]` | Detail |
| `/employee-dashboard/expenses` | List + create/edit payment-advice entries |
| `/employee-dashboard/invoices` | List + create/edit billing entries |

### Actions an employee can perform
- Create projects, expenses, invoices
- View projects with their linked expenses/invoices
- Edit entries they have permission to edit
- **Cannot** see profit figures (`canViewProfit = false` in [usePermissions](frontend/src/hooks/usePermissions.ts)); cannot delete; cannot manage showcase, leads, page content, or downloads.

### API endpoints called
Employees hit the same `/api/admin/*` URL space as admins; the backend's `requireRole('admin', 'employee')` middleware gates each route. Heavily used:
- `GET /api/admin/employee-metrics`
- `GET|POST|PUT /api/admin/projects[/:id]`
- `GET|POST|PUT /api/admin/expenses[/:id]`
- `GET|POST|PUT /api/admin/invoices[/:id]`

---

## Available scripts

### Root (`./package.json`)
| Script | Purpose |
|---|---|
| `npm run install:all` | Install root + frontend + backend deps |
| `npm run dev` | Run backend (3000) and frontend (3001) concurrently |
| `npm run dev:backend` | Backend only |
| `npm run dev:frontend` | Frontend only |
| `npm run build` | Build both |
| `npm run db:up` | `docker compose up -d` (Mongo) |
| `npm run db:down` | `docker compose down` |
| `npm run db:seed` | Run backend seed script |
| `npm run db:reset-passwords` | Force the two seeded users back to `admin@123` / `emp@123` |
| `npm run type-check` | `tsc --noEmit` in both packages |

### Backend (`backend/package.json`)
| Script | Purpose |
|---|---|
| `npm run dev` | `nodemon` + `tsx` |
| `npm start` | `tsx src/server.ts` (no watch) |
| `npm run build` | `tsc` |
| `npm run db:seed` / `npm run seed` | Seed users + content + leads |
| `npm run db:reset-passwords` | Reset seeded user passwords |

### Frontend (`frontend/package.json`)
| Script | Purpose |
|---|---|
| `npm run dev` | `next dev -p 3001` |
| `npm run build` | `next build` |
| `npm start` | `next start -p 3001` |
| `npm run lint` | `next lint` |
| `npm run type-check` | `tsc --noEmit` |

---

## Excluded from source

The original `balaji-prod-01` monorepo also contained:
- `apps/website` — the **public** half of the Next.js project: marketing/landing/about/contact components, public navigation/footer, scroll-reveal hooks, `lib/api.ts` (public-site fetches), `lib/defaults.ts`. **Excluded** — none of it is imported by either dashboard's route tree.
- `apps/admin` — a separate, older Vite+React admin SPA with no matching employee dashboard. **Excluded.**
- `packages/{config,types,ui,utils}` — monorepo shared packages that aren't actually imported by any retained file. **Excluded.**
- Root `src/` (legacy pre-monorepo Vite app), `docs/`, `infrastructure/`, `archive/`, `tools/`, `Makefile`, `turbo.json`, `pnpm-workspace.yaml`, `.husky/`, `.github/`. **Excluded.**
- Backend's `migrate-home-services.ts`, `migrate-solutions-*.ts`, `migrate-superadmin-to-admin.ts` are **kept under `backend/src/scripts/`** since they're one-off historical data migrations that may still be useful; they are NOT wired into any npm script.

No backend route was purely website-only — the website only consumes read-only GETs on `/api/page-content/*` and `/api/showcase-projects`, both of which are also CRUDed from the admin dashboard. Per the "if ambiguous, keep it" rule, those routes stayed.

---

## Known TODOs / caveats

- **Cloudinary creds are blank by default.** Showcase and CMS image uploads return 500 until you fill `CLOUDINARY_*` in `backend/.env`. The rest of the app works without them.
- **The CMS editor pages still live in the admin dashboard** (`/admin-dashboard/pages/{home,solutions,contact}`). They edit page content for a public website that is **not** part of this extraction. The endpoints work and the content persists; rendering it requires the public website (not included).
- **Rate-limit buckets for `/api/leads/submit` and `/api/leads/webhook`** remain wired up in `server.ts`. They're dead in a dashboards-only deployment but harmless — leave or strip as you see fit.
- **`globals.css`** retains a few unused animation keyframes from the website era — safe to prune later.
- **No tests** are bundled. The source `apps/website` had no test directory.
# Balaji---dashboard
