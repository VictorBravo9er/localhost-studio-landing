# Plans & Execution Tracker

This file tracks all architectural specifications, technical proposals, and implementation plans for the **R&V** agency platform and infrastructure.

---

## Plan Status Legend
- 🟡 **DRAFT**: Under discussion or pending review.
- 🟢 **APPROVED**: Ready for active development.
- 🔵 **IN PROGRESS**: Currently being implemented.
- 🟣 **COMPLETED**: Fully delivered and verified.
- 🔴 **SUPERSEDED / ARCHIVED**: Deprecated or replaced.

---

## Plans Index

| ID | Title | Owner(s) | Status | Created | Last Updated | Plan File |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **PLAN-001** | Portfolio Website & Autonomous Client Readout Channel (SDK-Based) | RickSnap, VictorBravo9er | 🔵 IN PROGRESS | 2026-10-17 | 2026-10-17 | [PLAN-001](./PLAN-001-portfolio-and-client-readout-pipeline.md) |
| **PLAN-002** | Dev Scaffolding & Docker/DB Management Harness (Didactiq-Pattern) | VictorBravo9er | 🟣 COMPLETED | 2026-11-04 | 2026-11-04 | (inline) |

---

## Detailed Status & Milestones

### [PLAN-001: Portfolio Website & Autonomous Client Readout Channel (SDK-Based)](./PLAN-001-portfolio-and-client-readout-pipeline.md)
- **Brand**: **R&V Studio** (`rvstudio.site` / `rvstudio.net`)
- **Status**: 🟢 APPROVED
- **Summary**: Full-stack agency website for R&V Studio with a deterministic, code-driven autonomous client intake pipeline using Resend, Supabase, and GitHub Octokit SDKs.
- **Design Tokens**: Warm stone/parchment light theme (`#F2E7CB`, `#C9C0A9`, `#9C9583`, `#787265`, `#4F4B42`) and complimentary obsidian taupe dark theme (`#1A1917`, `#282622`).
- **Milestones**:
  - [x] **Phase 1: Architecture & Data Layer (VictorBravo9er)**
    - [x] Project scaffolding (Vite 6, React 19, React Router v7, TypeScript, Tailwind CSS v4)
    - [x] PostgreSQL / Supabase migration (`clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, `automation_audit_logs`)
    - [x] Shared Zod intake and booking schemas
  - [x] **Phase 2: Frontend & UI/UX (RickSnap)**
    - [x] Hero, services showcase, case study grid, team bio
    - [x] Multi-step interactive client intake form with warm stone & obsidian taupe design tokens
    - [x] Admin Dev Control Room & Dev proposal email dispatch UI
  - [x] **Phase 3: SDK Automation & Serverless Edge Services (Joint)**
    - [x] Supabase storage & database client configuration with Vite client envs
    - [x] Resend integration via Supabase Edge Functions (`inbound-intake`, `send-dev-reply`)
    - [x] Scene 2 CSV Ingestion & Agentic LLM Pitch Engine via Edge Functions (`generate-pitch`, `dispatch-pitch`)
  - [ ] **Phase 4: Optimization, SEO & Launch**
    - [x] Configured project for Vercel deployment ([`vercel.json`](../../vercel.json) SPA routing rewrite)
    - [x] Enabled Vercel Supabase Marketplace environment variable compatibility (`envPrefix` in `vite.config.ts` and `src/lib/supabase/client.ts`)
    - [x] Streamlined codebase for Vercel + hosted Supabase; removed all Docker container infrastructure and migrated Edge Functions to [`supabase/functions/`](../../supabase/functions)
    - [x] Route-level lazy loading (`React.lazy` + `Suspense`) in [`src/App.tsx`](../../src/App.tsx) to eliminate >500kB monolithic chunk warning
    - [x] Configured Vitest test suite and schema validation tests (`make test`, `pnpm run test`)
    - [ ] Lighthouse audit (target 95+) & local business SEO metadata
    - [ ] Production deployment verification

---

### PLAN-002: Dev Scaffolding & Docker/DB Management Harness (Didactiq-Pattern)
- **Status**: 🟣 COMPLETED
- **Summary**: Ported the Didactiq (`Teacher-Assistant-Workspace`) dev harness pattern into R&V Studio. No frontend files moved — Docker and scripts reference the project root directly.
- **Milestones**:
  - [x] **Docker Compose Harness**
    - [x] [`docker-compose.yml`](../../docker-compose.yml) — production Nginx container serving Vite build
    - [x] [`docker-compose.dev.yml`](../../docker-compose.dev.yml) — dev override: Supabase lifecycle + Vite HMR
    - [x] [`Dockerfile`](../../Dockerfile) — multi-stage (base → prep → build → dev → prod)
    - [x] [`default.conf.template`](../../default.conf.template) — Nginx SPA config (no backend proxy)
    - [x] [`supabase/Dockerfile.dev`](../../supabase/Dockerfile.dev) — `docker:cli` + Node Supabase CLI image
    - [x] [`supabase/dev-entrypoint.sh`](../../supabase/dev-entrypoint.sh) — graceful `npx supabase start/stop` lifecycle
    - [x] [`logs/`](../../logs/) — log mount target directory
  - [x] **Makefile Task Runner**
    - [x] [`Makefile`](../../Makefile) — `make <name>` for remote / production targets and `make <name>-dev` for local dev stack
  - [x] **Python Script Tooling**
    - [x] [`scripts/_env_helper.py`](../../scripts/_env_helper.py) — env loader (`.env.local` / `.env.dev` / `.env`) + `DEV_` prefix support + project ref resolver
    - [x] [`scripts/migrate.py`](../../scripts/migrate.py) — Supabase CLI migration runner + TS type regen with custom `--db-url` flag
    - [x] [`scripts/db_dump.py`](../../scripts/db_dump.py) — DDL schema + seed data dump tool (`--local` vs `--linked`)
    - [x] [`scripts/deploy_edge_functions.py`](../../scripts/deploy_edge_functions.py) — incremental Edge Function deployment with drift detection
  - [x] **Documentation & Environments**
    - [x] [`.env.example`](../../.env.example) & [`.env.example.dev`](../../.env.example.dev) — split into remote production template and `DEV_` prefixed local dev template
    - [x] [`docs/systems/architecture-overview.md`](../systems/architecture-overview.md) — updated with local dev modes, `DEV_` prefixes, and remote vs dev Makefile target matrix
