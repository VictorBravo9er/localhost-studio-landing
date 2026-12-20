# LocalHost Studio Architecture Overview

## 1. System Topology & Architecture

LocalHost Studio is an agency web application and autonomous client outreach platform built for high performance, local business conversions, and automated client lifecycle management.

```mermaid
flowchart TD
    subgraph ClientFacing["Client Facing Vite SPA (Vercel: rvstudio.site / rvstudio.net)"]
        Hero["Portfolio, Services, Case Studies & Team"]
        InboundForm["Interactive Inbound Intake Form (Zod + React)"]
        ReviewPortal["Admin Dev Control Room & Proposal Dispatch UI"]
    end

    subgraph EdgeRuntime["Supabase Edge Functions Runtime (Deno)"]
        InboundFn["inbound-intake (/functions/v1/inbound-intake)"]
        ReplyFn["send-dev-reply (/functions/v1/send-dev-reply)"]
        PitchGenFn["generate-pitch (/functions/v1/generate-pitch)"]
        PitchDispatchFn["dispatch-pitch (/functions/v1/dispatch-pitch)"]
    end

    subgraph DataAndIntegrations["Persistence & External Services (Supabase Cloud & APIs)"]
        Supabase[("Supabase Cloud PostgreSQL DB")]
        Resend["Resend API (Email Alerts & Outreach Dispatch)"]
        Gemini["Google Gemini 2.5 Flash API (Outbound Pitch Engine)"]
    end

    InboundForm -->|Validate & Invoke| InboundFn
    InboundFn -->|Persist Inquiries| Supabase
    InboundFn -->|Alert Devs| Resend
    ReviewPortal -->|Direct Query| Supabase
    ReviewPortal -->|Compose & Dispatch| ReplyFn
    ReplyFn -->|Send Proposal| Resend
    ReviewPortal -->|Client CSV Ingestion| Supabase
    ReviewPortal -->|Trigger AI Pitch| PitchGenFn
    PitchGenFn -->|Generate Pitch Copy| Gemini
    PitchGenFn -->|Store Pitches| Supabase
    ReviewPortal -->|Approve & Dispatch| PitchDispatchFn
    PitchDispatchFn -->|Outbound Cold Email| Resend
```

## 2. Tech Stack Specification

- **Frontend & App Framework**: Vite 6+ with React 19, React Router v7, and TypeScript (hosted on Vercel)
- **Code-Splitting & Routing**: On-demand route splitting with `React.lazy()` and `<Suspense>` (`HomePage` vs. `AdminPage`) for minimal initial client payload
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) with custom LocalHost Studio design tokens (warm stone `#F2E7CB`, `#C9C0A9`, `#9C9583`, `#787265`, `#4F4B42` and obsidian taupe `#1A1917`, `#282622`)
- **Typography**: Self-hosted Instrument Sans (variable, weights 400–700) for primary/display text and IBM Plex Mono Regular for terminal-style accents; both are distributed under the SIL Open Font License 1.1 from `public/fonts/`.
- **Public Layout**: The homepage uses the full available viewport width, with `16–32px` header edge padding and `32–48px` main-content edge padding. Desktop section navigation is opened by an accessible circular right-edge click toggle and remains open until the trigger is clicked again; its arrow rotates from left to right while the panel expands and retracts, and mobile navigation remains directly beneath the brand header.
- **Icons & Visuals**: Lucide React
- **Theme**: Global Auto/Dark/Light theme controlled by `data-theme` on the root HTML element and persisted in `localStorage`; Auto mode follows the visitor's OS preference, and the public header exposes an accessible segmented pill control.
- **Validation & Parsing**: Zod & PapaParse
- **Testing**: Vitest for unit tests and schema contract validation (`make test`, `pnpm run test`)
- **Database & Backend**: Hosted Supabase PostgreSQL (`clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, `automation_audit_logs`) with modern opaque keys and ES256 verification.
- **Serverless Edge Layer**: Supabase Edge Functions ([`supabase/functions/`](../../supabase/functions/)) running on Deno Edge Runtime for secret-backed operations (Resend email delivery, Google Gemini LLM generation).
- **Email Delivery**: Resend API (`https://api.resend.com/emails`) with deterministic graceful simulation fallback when key is unconfigured.
- **LLM Engine**: Google Gemini 2.5 Flash API with deterministic local template fallback when key is unconfigured.

## 3. Operational Workflows

1. **Scene 1 (Inbound Intake & Human-in-the-Loop Review)**: Client inquiry submission from Vite SPA $\rightarrow$ validated and stored in Supabase via `inbound-intake` Edge Function $\rightarrow$ alert emailed to RickSnap & VictorBravo9er via Resend $\rightarrow$ developers inspect in Vite Admin UI $\rightarrow$ developer replies with tailored proposal directly to client via `send-dev-reply` Edge Function.
2. **Scene 2 (Outbound CSV & Agentic LLM Pitch Engine)**: Ingestion of structured local business CSV $\rightarrow$ validated via PapaParse & Zod and stored in `outbound_leads` $\rightarrow$ `generate-pitch` Edge Function prompts Gemini 2.5 Flash context-aware pitch based on whether business has website, business type, location, and observed pain points $\rightarrow$ stored in `outbound_pitches` $\rightarrow$ dev review and dispatch via `dispatch-pitch` Edge Function.

## 4. Production Deployment & Local Workflow

### Production Architecture (Vercel + Hosted Supabase)

The application architecture is completely serverless and requires no container orchestration or Docker infrastructure:

- **Frontend Hosting (Vercel)**:
  - The Vite React SPA is deployed directly on **Vercel** (`rvstudio.site` / `rvstudio.net`).
  - Configured via [`vercel.json`](../../vercel.json) with client-side SPA rewrite rules (`/(.*) -> /index.html`) to ensure seamless deep linking and client routing for `/` and `/admin`.
  - Build command: `tsc && vite build` outputting to `dist/`.
- **Backend & Database (Hosted Supabase)**:
  - Connected via the **Vercel Supabase Integration Marketplace**, which automatically provisions and manages:
    - `SUPABASE_URL` / `VITE_SUPABASE_URL`
    - `SUPABASE_ANON_KEY` / `VITE_SUPABASE_PUBLISHABLE_KEY`
  - In [`vite.config.ts`](../../vite.config.ts), `envPrefix: ["VITE_", "SUPABASE_"]` ensures both standard Vite and Vercel marketplace variables are safely accessible in the client bundle.
  - Supabase Edge Functions ([`supabase/functions/`](../../supabase/functions/)) deploy directly to the Supabase Cloud project (`inbound-intake`, `send-dev-reply`, `generate-pitch`, `dispatch-pitch`).
  - Database migrations in [`supabase/migrations/`](../../supabase/migrations/) define the schema for the cloud database.

### Local Development Workflow

Two modes are available:

#### Mode A — Local Dev Server (Vite + Local Supabase CLI)

Spins up the Vite dev server with Hot Module Replacement (HMR) connecting to the local Supabase container stack (`supabase start`).

```bash
make dev
# or
pnpm run dev
```

Requires `.env.local` copied from [`.env.dev.example`](../../.env.dev.example):

```bash
cp .env.dev.example .env.local
```
This configures `VITE_DEV_SUPABASE_URL` (`http://127.0.0.1:54321`) and `VITE_DEV_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`).

#### Mode B — Docker Multi-Container Dev Stack

Spins up the rootless container dev stack via Docker Compose:

```bash
make docker-dev
```

| Service                     | Port / URL               |
| --------------------------- | ------------------------ |
| Vite SPA (HMR)              | `http://localhost:3000`  |
| Supabase Gateway / REST API | `http://127.0.0.1:54321` |
| Supabase Studio             | `http://127.0.0.1:54323` |
| PostgreSQL                  | `localhost:54322`        |
| Mailpit (Email Web UI)      | `http://127.0.0.1:54324` |

---

## 5. Database Management & Automation Harness

The [`scripts/`](../../scripts/) directory provides a Python CLI harness leveraging the official Supabase CLI via `npx`.

### Environment Configuration & Precedence

- **Local Dev (`.env.dev.example` → `.env.local`)**: Uses `DEV_` prefixes (`DEV_POSTGRES_URI`, `DEV_SUPABASE_SECRET_KEY`, `VITE_DEV_SUPABASE_URL`, `VITE_DEV_SUPABASE_PUBLISHABLE_KEY`) to prevent accidental collisions with remote production credentials.
- **Production (`.env.example`)**: Contains the standard production environment template with modern publishable and secret keys (`VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`).

| Script                                                                       | Purpose                                                                                                |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [`scripts/_env_helper.py`](../../scripts/_env_helper.py)                     | Loads `.env.local`/`.env`, resolves `POSTGRES_URI` (with `DEV_POSTGRES_URI` fallback) and project refs |
| [`scripts/migrate.py`](../../scripts/migrate.py)                             | Executes incremental migrations and TypeScript type generation                                         |
| [`scripts/db_dump.py`](../../scripts/db_dump.py)                             | Dumps DDL schemas to `supabase/schemas/` and data to `supabase/seed.sql`                               |
| [`scripts/deploy_edge_functions.py`](../../scripts/deploy_edge_functions.py) | Incremental Edge Function deployment with remote drift detection                                       |

### `make` Target Convention

To protect production databases and provide clear boundaries:

- **`make <name>`**: Targets the **remote / production** linked Supabase environment.
- **`make <name>-dev`**: Targets the **local** developer container stack.

```bash
# --- Remote / Linked Supabase Project ---
make migrate                   # Push unapplied migrations to linked remote DB
make migrate-status            # Show migration status on linked remote DB
make types                     # Regenerate database.types.ts from remote DB
make db-dump                   # Dump both schema and seed data from remote DB
make db-dump-schema            # Dump remote DDL schema to supabase/schemas/
make db-dump-data              # Dump remote data to supabase/seed.sql
make deploy-functions          # Deploy Edge Functions to remote project
make deploy-functions-status   # Check diff/drift of Edge Functions

# --- Local Supabase Stack ---
make db-setup-dev              # Initialize local DB (applies migrations + regens types)
make db-reset-dev              # Reset local DB (destructive teardown + re-migration)
make migrate-dev               # Apply unapplied migrations to local Postgres
make migrate-status-dev        # Show status of local migrations
make types-dev                 # Regenerate database.types.ts from local Postgres
make db-dump-dev               # Dump both schema and seed data from local DB
make db-dump-schema-dev        # Dump local DDL schema to supabase/schemas/
make db-dump-data-dev          # Dump local table data to supabase/seed.sql
```
