# Vyantric Company Profile

Full-stack company profile web application and public REST API (`v1`) for **Vyantric** (*PT Vyantric Teknologi Siber*) — a Managed Cyber Defense & Security Operations provider (24/7 SOC, MDR, Threat Intelligence, Incident Response, and Compliance Reporting).

All company profile content is stored in **PostgreSQL** via **Prisma**, rendered server-side in **Next.js App Router**, and exposed through a documented JSON API with an interactive **Cyber Resilience Assessment** submission and deterministic package recommendation engine.

## Features

- **Database-backed Company Profile UI**: Hero highlights, company profile & core values, service catalog & tiers (`ESSENTIAL`, `PRO`, `SOVEREIGN`), add-ons & billing scope notes, security operations cycle & onboarding roadmaps, contractual SLA & benchmarks, filterable industry scenarios, and an interactive Cyber Resilience Assessment form.
- **REST API v1 & OpenAPI 3.0.3**: Consistent response envelope (`{ success, message, data, meta }` / `{ success: false, message, error, meta }`), machine-readable spec at `/api/v1/openapi`, and interactive API reference page at `/api-docs`.
- **Deterministic Recommendation Engine**: Evaluates industry, endpoint range, site count, regulatory status, preferred model, and current maturity to recommend a service tier, readiness tier, and estimated add-ons.
- **Security Controls**:
  - Strict Zod input validation, mass-assignment rejection, and HTML/control-character sanitization.
  - Timing-safe `x-api-key` verification for admin assessment access (`GET /api/v1/assessments`) and PII-redacted lookup by reference code (`GET /api/v1/assessments/{referenceCode}`).
  - In-memory sliding-window per-IP rate limiting on `POST /api/v1/assessments`.
  - Security headers (`CSP`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `HSTS` in production).

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling**: Tailwind CSS v4
- **Database & ORM**: PostgreSQL + Prisma 6
- **Validation**: Zod 4
- **Testing & Linting**: Vitest 5, ESLint 10 (`eslint-config-next`)

## Project Structure

```text
├── prisma/
│   ├── schema.prisma          # PostgreSQL schema (profile, catalog, ops, SLA, scenarios, assessments)
│   └── seed.ts                # Idempotent database seeder
├── src/
│   ├── app/
│   │   ├── page.tsx           # Server-rendered company profile page (force-dynamic)
│   │   ├── api-docs/page.tsx  # Human-readable API v1 reference
│   │   └── api/v1/            # REST API route handlers
│   ├── components/
│   │   ├── layout/            # Navbar & footer
│   │   ├── sections/          # Hero, profile, catalog, operations, metrics, scenarios, assessment
│   │   └── ui/                # Shared UI primitives & tabs
│   └── server/
│       ├── db/                # Singleton Prisma client
│       ├── lib/               # API response helpers, errors, auth, rate limiter, OpenAPI spec
│       ├── services/          # Data access & deterministic recommendation engine
│       └── validators/        # Zod schemas for requests and query parameters
├── tests/unit/                # Unit tests (recommendation engine, validators, security)
├── docker-compose.yml         # Optional local PostgreSQL 16 container
└── .env.example               # Environment variable template
```

## Getting Started

### 1. Prerequisites

- **Node.js** 20+ and `npm`
- **PostgreSQL 16+** via one of:
  - **Supabase** (managed PostgreSQL)
  - **Neon** (serverless PostgreSQL)
  - **Local Docker** (`docker compose up -d` using `docker-compose.yml`)

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and set:

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection URL used at runtime (pooled connection for Supabase/Neon). |
| `DIRECT_URL` | Yes | Direct PostgreSQL connection URL used by Prisma schema push, migrations, and seeding. |
| `ADMIN_API_KEY` | Yes | Secret key checked via the `x-api-key` header for admin assessment endpoints. |
| `ASSESSMENT_RATE_LIMIT_PER_MINUTE` | No | Max `POST /api/v1/assessments` requests per IP per minute (default: `10`). |

Generate a strong `ADMIN_API_KEY`:

```bash
node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
```

### 4. Push Schema & Seed Content

If using local Docker PostgreSQL:

```bash
docker compose up -d
```

Push the Prisma schema and run the idempotent seeder:

```bash
npm run db:setup
```

### 5. Run the Development Server

```bash
npm run dev
```

Open:
- Web app: [http://localhost:3000](http://localhost:3000)
- API reference: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- Health check: [http://localhost:3000/api/v1/health](http://localhost:3000/api/v1/health)

## API Endpoints (`v1`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Public | Service health & PostgreSQL connectivity check |
| `GET` | `/api/v1/company` | Public | Company profile, pillars, differentiators, frameworks, industries |
| `GET` | `/api/v1/catalog` | Public | Full catalog (services, models, packages, add-ons, notes) |
| `GET` | `/api/v1/services` | Public | Operated services (`?category=OPERATED`) |
| `GET` | `/api/v1/packages` | Public | Service tiers (`?code=ESSENTIAL\|PRO\|SOVEREIGN`) |
| `GET` | `/api/v1/addons` | Public | Add-ons, inclusions, exclusions, and definitions |
| `GET` | `/api/v1/operations` | Public | Continuous cycle, incident workflow, 90-day & 12-month roadmaps |
| `GET` | `/api/v1/metrics` | Public | Contractual SLA (`?severity=low\|medium\|high`), metrics, benchmarks |
| `GET` | `/api/v1/scenarios` | Public | Industry scenarios (`?industry=...&search=...`) |
| `POST` | `/api/v1/assessments` | Public (rate-limited) | Submit a Cyber Resilience Assessment and receive recommendation |
| `GET` | `/api/v1/assessments` | `x-api-key` | Paginated list of stored submissions |
| `GET` | `/api/v1/assessments/{referenceCode}` | Optional `x-api-key` | Status summary without key; full record with valid key |
| `GET` | `/api/v1/openapi` | Public | OpenAPI 3.0.3 JSON specification |

### Example: Submit an Assessment

```bash
curl -X POST http://localhost:3000/api/v1/assessments \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Budi Santoso",
    "workEmail": "budi@banknusantara.co.id",
    "companyName": "PT Bank Nusantara Digital",
    "industry": "FINANCIAL_SERVICES",
    "endpointRange": "BETWEEN_201_500",
    "siteCount": 3,
    "isRegulatedEntity": true,
    "preferredModel": "MANAGED_SOC",
    "currentMaturity": "LIMITED_IT_TEAM",
    "assessmentScopes": ["DISCOVERY_CRITICAL_ASSET", "IR_COMPLIANCE_GAP"],
    "consentToContact": true
  }'
```

### Example: List Stored Assessments (Admin)

```bash
curl http://localhost:3000/api/v1/assessments \
  -H "x-api-key: YOUR_ADMIN_API_KEY"
```

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint across the repository |
| `npm test` | Run Vitest unit test suite |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:push` | Push Prisma schema to PostgreSQL |
| `npm run db:migrate` | Apply production Prisma migrations (`migrate deploy`) |
| `npm run db:seed` | Run idempotent content seeder (`prisma/seed.ts`) |
| `npm run db:setup` | Push schema and seed initial data |

## Deployment (Vercel + Supabase / Neon)

1. Provision a PostgreSQL database on **Supabase** or **Neon**.
2. Push the schema and seed data against your production database (`npm run db:setup`).
3. Import the repository into **Vercel** and configure the environment variables:
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `ADMIN_API_KEY`
   - `ASSESSMENT_RATE_LIMIT_PER_MINUTE` (optional, default `10`)
4. Deploy and verify `/api/v1/health` returns `200 OK` with `"database": "up"`.
