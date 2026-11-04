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
| **PLAN-001** | Portfolio Website & Autonomous Client Readout Channel (SDK-Based) | RickSnap, VictorBravo9er | 🔵 IN PROGRESS | 2026-10-17 | 2026-10-17 | [PLAN-001](file:///home/victor/antigravity/R&V/plans/PLAN-001-portfolio-and-client-readout-pipeline.md) |
| **PLAN-002** | Dev Scaffolding & Docker/DB Management Harness (Didactiq-Pattern) | VictorBravo9er | 🟣 COMPLETED | 2026-11-04 | 2026-11-04 | (inline) |

---

## Detailed Status & Milestones

### [PLAN-001: Portfolio Website & Autonomous Client Readout Channel (SDK-Based)](file:///home/victor/antigravity/R&V/plans/PLAN-001-portfolio-and-client-readout-pipeline.md)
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
    - [x] Configured project for Vercel deployment ([`vercel.json`](file:///home/victor/antigravity/R&V/vercel.json) SPA routing rewrite)
    - [x] Enabled Vercel Supabase Marketplace environment variable compatibility (`envPrefix` in `vite.config.ts` and `src/lib/supabase/client.ts`)
    - [x] Streamlined codebase for Vercel + hosted Supabase; removed all Docker container infrastructure and migrated Edge Functions to [`supabase/functions/`](file:///home/victor/antigravity/R&V/supabase/functions)
    - [ ] Lighthouse audit (target 95+) & local business SEO metadata
    - [ ] Production deployment verification

---

### PLAN-002: Dev Scaffolding & Docker/DB Management Harness (Didactiq-Pattern)
- **Status**: 🟣 COMPLETED
- **Summary**: Ported the Didactiq (`Teacher-Assistant-Workspace`) dev harness pattern into R&V Studio. No frontend files moved — Docker and scripts reference the project root directly.
- **Milestones**:
  - [x] **Docker Compose Harness**
    - [x] [`docker-compose.yml`](file:///home/victor/antigravity/R&V/docker-compose.yml) — production Nginx container serving Vite build
    - [x] [`docker-compose.dev.yml`](file:///home/victor/antigravity/R&V/docker-compose.dev.yml) — dev override: Supabase lifecycle + Vite HMR
    - [x] [`Dockerfile`](file:///home/victor/antigravity/R&V/Dockerfile) — multi-stage (base → prep → build → dev → prod)
    - [x] [`default.conf.template`](file:///home/victor/antigravity/R&V/default.conf.template) — Nginx SPA config (no backend proxy)
    - [x] [`supabase/Dockerfile.dev`](file:///home/victor/antigravity/R&V/supabase/Dockerfile.dev) — `docker:cli` + Node Supabase CLI image
    - [x] [`supabase/dev-entrypoint.sh`](file:///home/victor/antigravity/R&V/supabase/dev-entrypoint.sh) — graceful `npx supabase start/stop` lifecycle
    - [x] [`logs/`](file:///home/victor/antigravity/R&V/logs/) — log mount target directory
  - [x] **Makefile Task Runner**
    - [x] [`Makefile`](file:///home/victor/antigravity/R&V/Makefile) — `make dev`, `make docker-dev`, `make docker-prod`, DB + Edge Function targets
  - [x] **Python Script Tooling**
    - [x] [`scripts/_env_helper.py`](file:///home/victor/antigravity/R&V/scripts/_env_helper.py) — env loader + project ref resolver
    - [x] [`scripts/migrate.py`](file:///home/victor/antigravity/R&V/scripts/migrate.py) — Supabase CLI migration runner + TS type regen
    - [x] [`scripts/db_dump.py`](file:///home/victor/antigravity/R&V/scripts/db_dump.py) — DDL schema + seed data dump tool
    - [x] [`scripts/deploy_edge_functions.py`](file:///home/victor/antigravity/R&V/scripts/deploy_edge_functions.py) — incremental Edge Function deployment with drift detection
  - [x] **Documentation**
    - [x] [`systems/architecture-overview.md`](file:///home/victor/antigravity/R&V/systems/architecture-overview.md) — updated with local dev modes and DB harness reference
