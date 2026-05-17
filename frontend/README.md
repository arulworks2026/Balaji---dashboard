# Balaji & Co — Internal Dashboards

Standalone Next.js 14 app containing **only** the Admin and Employee dashboards extracted from the original `balaji-prod-01` monorepo. No public website, no marketing pages, no customer-facing content is included.

---

## Tech stack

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
| Class utils | `clsx`, `tailwind-merge` | `^2.0.0` |
| Auth | JWT in `localStorage`, custom `AuthContext` | — |
| Language | TypeScript | `^5.2.2` |

---

## Folder structure

```
.
├── src/
│   ├── app/                              # Next.js App Router
│   │   ├── layout.tsx                    # Root HTML + <Providers>
│   │   ├── providers.tsx                 # QueryClientProvider + AuthProvider + Toaster
│   │   ├── page.tsx                      # `/`  → redirect to /admin-login
│   │   ├── globals.css                   # Tailwind layers + a few keyframes
│   │   ├── admin-login/page.tsx          # `/admin-login`
│   │   ├── admin-dashboard/              # All admin routes (see below)
│   │   └── employee-dashboard/           # All employee routes (see below)
│   │
│   ├── components/admin/                 # Dashboard UI primitives
│   │   ├── Badge.tsx                     # AdminBadge (color variants)
│   │   ├── Button.tsx                    # AdminButton (variants, sizes)
│   │   ├── ConfirmDialog.tsx             # Async-confirm modal
│   │   ├── EmptyState.tsx                # Empty-list placeholder
│   │   ├── Modal.tsx                     # Generic modal
│   │   ├── Pagination.tsx                # Page navigation
│   │   └── Spinner.tsx                   # AdminSpinner + AdminPageSpinner
│   │
│   ├── context/AuthContext.tsx           # JWT auth state, role-based redirect, useAuth()
│   ├── hooks/
│   │   ├── useDebounce.ts                # Debounced value (used in search filters)
│   │   └── usePermissions.ts             # canEdit / canDelete / canViewProfit
│   │
│   └── lib/
│       ├── admin/client.ts               # Axios instance with auth interceptors
│       ├── admin/services.ts             # All API endpoint wrappers + shared types
│       ├── constants.ts                  # PAYMENT_MODES, REF_ID_LABELS
│       └── utils.ts                      # cn() — clsx + tailwind-merge
│
├── public/                               # (empty — no public assets are referenced by dashboard code)
├── .env.example
├── .gitignore
├── next.config.mjs
├── tailwind.config.ts
├── postcss.config.js
├── tsconfig.json
├── next-env.d.ts
├── package.json
└── README.md
```

---

## Setup

```bash
# 1. Install
npm install

# 2. Environment
cp .env.example .env.local
# then edit .env.local — point NEXT_PUBLIC_API_URL at your backend

# 3. Dev server (defaults to http://localhost:3001)
npm run dev
```

The app expects a backend exposing `/api/*` endpoints on `NEXT_PUBLIC_API_URL`. The backend is **not** part of this extraction — it lives in the original `balaji-prod-01` monorepo at `apps/backend`.

---

## Routing & auth

- **`/`** — server redirect to `/admin-login` ([src/app/page.tsx](src/app/page.tsx))
- **`/admin-login`** — login form; on success, [AuthContext](src/context/AuthContext.tsx) routes by role:
  - `role: 'admin'` → `/admin-dashboard`
  - `role: 'employee'` → `/employee-dashboard`
  - any other role / inactive account → login error shown
- **`/admin-dashboard/*`** — guarded inside [admin-dashboard/layout.tsx](src/app/admin-dashboard/layout.tsx); employees hitting this path are bounced to `/employee-dashboard`; unauthenticated visitors are bounced to `/admin-login`.
- **`/employee-dashboard/*`** — symmetric guard in [employee-dashboard/layout.tsx](src/app/employee-dashboard/layout.tsx); admins are bounced to `/admin-dashboard`.
- **401 response anywhere** — the axios interceptor in [lib/admin/client.ts](src/lib/admin/client.ts) clears the token and redirects to `/admin-login`.

Token storage: JWT + serialized user in `localStorage` under keys `auth_token` and `auth_user`.

> **Route naming note:** the source project uses `/admin-dashboard/*` and `/employee-dashboard/*` (not `/admin/*` and `/employee/*`). These names are preserved as-is so no internal `Link` / `router.push` calls had to be edited.

---

## Admin Dashboard

**Role required:** `admin`. Routes are at `/admin-dashboard/*`.

### Landing page — `/admin-dashboard`
Widgets ([src/app/admin-dashboard/page.tsx](src/app/admin-dashboard/page.tsx)):
- **Total Leads** stat card (with 7-day delta)
- **New Leads** stat card
- **Contacted** stat card
- **Contact Rate** stat card (with closed-count footer)
- **Quick Actions:** New Project · View Leads
- **Recent Leads** list (status badges, polled every 30s via `adminDashboardService.getMetrics`)

### Routes
| Path | Description |
|---|---|
| `/admin-dashboard` | Overview metrics + recent leads |
| `/admin-dashboard/leads` | List, filter, update status (new / contacted / closed), edit notes, delete leads |
| `/admin-dashboard/projects` | List/search projects; status filter |
| `/admin-dashboard/projects/new` | Create project (form) |
| `/admin-dashboard/projects/[id]` | Project detail view with expenses/invoices/profit |
| `/admin-dashboard/projects/[id]/edit` | Edit project fields |
| `/admin-dashboard/expenses` | **Payment Advice** — list/filter/CRUD expense entries (credit/debit, payment modes) |
| `/admin-dashboard/invoices` | **Billing** — list/filter/CRUD invoice entries |
| `/admin-dashboard/showcase` | Showcase projects list (draft/published, featured, ordering) |
| `/admin-dashboard/showcase/new` | Create showcase project |
| `/admin-dashboard/showcase/[id]/edit` | Edit showcase project |
| `/admin-dashboard/pages/home` | CMS-style editor for the public-site Home page content |
| `/admin-dashboard/pages/solutions` | CMS-style editor for the Solutions page content |
| `/admin-dashboard/pages/contact` | CMS-style editor for the Contact page content |
| `/admin-dashboard/download` | Download financial report (PDF via jsPDF) — payment-advice + billing per company |

### CRUD matrix
| Resource | Create | Read | Update | Delete |
|---|---|---|---|---|
| Projects | ✅ | ✅ | ✅ | ✅ |
| Leads | — | ✅ | ✅ (status/notes) | ✅ |
| Expenses (Payment Advice) | ✅ | ✅ | ✅ | ✅ |
| Invoices (Billing) | ✅ | ✅ | ✅ | ✅ |
| Showcase projects | ✅ | ✅ | ✅ | ✅ |
| Page content (home/solutions/contact) | — | ✅ | ✅ | — |

### API endpoints called
All defined in [src/lib/admin/services.ts](src/lib/admin/services.ts), prefixed with `NEXT_PUBLIC_API_URL/api`:

- `POST /auth/login`, `GET /auth/profile`
- `GET /admin` (overview metrics), `GET /admin/employee-metrics`
- `GET|POST|PUT|DELETE /admin/projects[/:id]`
- `GET /admin/expenses`, `GET /admin/expenses/:id`, `POST|PUT|DELETE /admin/expenses[/:id]`, `GET /admin/expenses/project/:id/profit`
- `GET /admin/invoices`, `GET /admin/invoices/:id`, `POST|PUT|DELETE /admin/invoices[/:id]`, `GET /admin/invoices/project/:id/profit`
- `GET /leads`, `PATCH /leads/:id`, `DELETE /leads/:id`
- `GET /page-content/{home,solutions,contact}`, `PUT /page-content/admin/{home,solutions,contact}`
- `GET|POST|PUT|DELETE /showcase-projects[/admin][/:id]`
- `GET /admin/download/report?companyName=…`

---

## Employee Dashboard

**Role required:** `employee`. Routes are at `/employee-dashboard/*`.

### Landing page — `/employee-dashboard`
Widgets ([src/app/employee-dashboard/page.tsx](src/app/employee-dashboard/page.tsx)):
- **Total Projects** stat card
- **Total Expenses** stat card
- **Total Invoices** stat card
- **Quick Actions:** New Project · New Expense · New Invoice

Metrics polled every 30s via `adminDashboardService.getEmployeeMetrics`.

### Routes
| Path | Description |
|---|---|
| `/employee-dashboard` | Overview counts + quick actions |
| `/employee-dashboard/projects` | List projects the employee can interact with |
| `/employee-dashboard/projects/new` | Create project |
| `/employee-dashboard/projects/[id]` | Project detail |
| `/employee-dashboard/expenses` | List + create/edit expense entries (Payment Advice) |
| `/employee-dashboard/invoices` | List + create/edit invoice entries (Billing) |

### Actions an employee can perform
- Create projects, expenses, invoices
- View projects and their linked expenses/invoices
- Edit entries they have permission to edit
- Profit figures and destructive actions are gated by [usePermissions()](src/hooks/usePermissions.ts) — `canEdit` / `canDelete` / `canViewProfit` are all `false` for non-admin users, so the employee dashboard hides those affordances.

### API endpoints called
Employees hit the same backend service file ([src/lib/admin/services.ts](src/lib/admin/services.ts)). The backend enforces role-based authorization on each route; the frontend reflects that via `usePermissions`.

Most-used endpoints from the employee dashboard:
- `GET /admin/employee-metrics`
- `GET|POST|PUT /admin/projects[/:id]`
- `GET|POST|PUT /admin/expenses[/:id]`
- `GET|POST|PUT /admin/invoices[/:id]`

---

## Environment variables

| Variable | Used by | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | [src/lib/admin/client.ts](src/lib/admin/client.ts) | Base URL of the backend API. The axios client appends `/api`. No trailing slash. |

See [.env.example](.env.example).

---

## Available scripts

| Script | What it does |
|---|---|
| `npm run dev` | `next dev -p 3001` — dev server on port 3001 |
| `npm run build` | `next build` — production build |
| `npm start` | `next start -p 3001` — serve the production build |
| `npm run lint` | `next lint` |
| `npm run type-check` | `tsc --noEmit` |

---

## Excluded from source

The original `balaji-prod-01` monorepo contained:
- `apps/website` — Next.js app that **also** held the dashboards. The public-site portion of that app (landing page, home/contact/solutions section components, public Header/Footer, marketing UI primitives, scroll-reveal hooks, `lib/api.ts`, `lib/defaults.ts`, `lib/types.ts`) was **intentionally excluded** — none of it is imported by the admin or employee dashboard route trees.
- `apps/admin` — A separate, older Vite+React admin SPA. Excluded because it has no matching employee dashboard.
- `apps/backend` — Node/Express API. Excluded; this app talks to it over HTTP at `NEXT_PUBLIC_API_URL`.
- `packages/{config,types,ui,utils}` — Monorepo shared packages. Excluded; none are imported by website-app code.
- Root `src/` (legacy pre-monorepo Vite app), `docs/`, `infrastructure/`, `archive/`, `tools/`, `docker-compose.yml`, `Makefile`, `turbo.json`, `pnpm-workspace.yaml`, `.husky/`, `.github/`.

If a future requirement needs the backend, copy `apps/backend` from the source project alongside this app and point `NEXT_PUBLIC_API_URL` at it.

---

## Known TODOs / caveats

- **Backend dependency** — this app is non-functional without the original `apps/backend` (or a compatible API) running and reachable. The login page will surface a network error otherwise.
- **CMS editor pages still live in the admin dashboard.** Routes `/admin-dashboard/pages/{home,solutions,contact}` exist so an admin can edit copy for the public website. The public website itself is **not** included in this extraction; those editors will keep working, but their changes only matter once the public website is re-deployed against the same backend.
- **`globals.css` retains some animation keyframes** (`floatBadge`, `marqueeScroll`, `gradientShift`, `.reveal`, etc.) that were originally used by website-only components. They're harmless but dead — safe to prune later.
- **No tests copied.** The source `apps/website` had no test directory; the source `apps/admin` Vite app had tests but lives outside this extraction.
- **`public/` is empty.** No static assets were referenced by reachable dashboard code.
