# PLAN-002: Dev Scaffolding & Docker/DB Management Harness (Didactiq-Pattern)

- **Status**: 🟣 COMPLETED
- **Owner**: VictorBravo9er
- **Created**: 2026-11-04
- **Summary**: Ported the Didactiq (`Teacher-Assistant-Workspace`) dev harness pattern into R&V Studio. No frontend files moved — Docker and scripts reference the project root directly.

---

## Milestones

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
