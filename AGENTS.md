# AGENTS.md

Welcome to the **R&V Studio** project. This file establishes standard operating procedures and mandatory behaviors for AI agents and automated assistants working in this repository.

---

## 1. Context & Architecture-First Rule (Mandatory)

Before inspecting source code, writing implementations, or making assumptions:
1. **Always read system documentation first**:
   - Inspect [`./systems/`](file:///home/victor/antigravity/R&V/systems) before reviewing or reading any files under `src/` or code directories.
   - The documentation in [`./systems/`](file:///home/victor/antigravity/R&V/systems) contains the authoritative architectural patterns, domain models, integrations, and contracts.
2. **Mandatory Documentation Synchronization**:
   - Whenever any architectural, schema, or system-level modification is planned or executed, you **must** update the relevant documentation in [`./systems/`](file:///home/victor/antigravity/R&V/systems).
   - Never leave architectural changes undocumented.

---

## 2. Project Directory Structure & Artifacts

- **[`./plans/`](file:///home/victor/antigravity/R&V/plans)**:
  - Contains incremental technical plans, task specifications, and implementation roadmaps (e.g., `PLAN-001-...md`).
  - Refer to [`./plans/README.md`](file:///home/victor/antigravity/R&V/plans/README.md) for current status tracking, ownership, and milestone checklists.
- **[`./systems/`](file:///home/victor/antigravity/R&V/systems)**:
  - Contains system design documents, architectural diagrams, API contracts, database schemas, and integration specifications.
  - Must remain in sync with real implementation.
- **[`./supabase/`](file:///home/victor/antigravity/R&V/supabase)**:
  - Authoritative location for Supabase configuration, Edge Functions, database schemas, DDL definitions, seed scripts, and incremental migrations.
  - Migrations reside under [`./supabase/migrations/`](file:///home/victor/antigravity/R&V/supabase/migrations), starting with [`supabase/migrations/20261017000001_initial_schema.sql`](file:///home/victor/antigravity/R&V/supabase/migrations/20261017000001_initial_schema.sql).
  - All future schema additions, alterations, and data migrations **must** be created as timestamped migrations under `supabase/migrations/` using `npx supabase migration new` or sequential SQL files.
  - Edge Functions reside under [`./supabase/functions/`](file:///home/victor/antigravity/R&V/supabase/functions).
  - Standalone `schema.sql` files outside migrations must never be used as the source of truth.
- **`src/`** (Vite React Application):
  - React application code (pages, components, SDK services, Supabase client).

---

## 3. Database & Migrations Management Rule (Mandatory)

1. **Migration Source of Truth**:
   - `supabase/migrations/` is the single source of truth for the database state.
   - Do NOT maintain loose or standalone `schema.sql` files outside migrations. The initial schema is captured in [`20261017000001_initial_schema.sql`](file:///home/victor/antigravity/R&V/supabase/migrations/20261017000001_initial_schema.sql).
2. **Sequential Incremental Migrations**:
   - Whenever a database table, column, index, policy, or schema change is required, generate a new migration file via `npx supabase migration new <name>` in `supabase/migrations/`.
   - Update [`supabase/migrations/README.md`](file:///home/victor/antigravity/R&V/supabase/migrations/README.md) and [`systems/database-schema.md`](file:///home/victor/antigravity/R&V/systems/database-schema.md) to record the newly applied migration.
3. **No Mock Fallbacks in DB Actions**:
   - Server actions querying or mutating the database must directly connect to Supabase and handle errors explicitly; never inject fake/mock records or fall back to mock IDs.

---

## 4. Workflow Protocol

1. **Orientation**:
   - Check [`./plans/README.md`](file:///home/victor/antigravity/R&V/plans/README.md) to understand current sprint milestones and active plans.
   - Review related design files in [`./systems/`](file:///home/victor/antigravity/R&V/systems).
2. **Implementation**:
   - Follow Next.js, TypeScript, and Tailwind CSS best practices as outlined in the system and plan documents.
3. **Synchronization**:
   - If an implementation alters architecture, interfaces, or system constraints, immediately reflect the change in [`./systems/`](file:///home/victor/antigravity/R&V/systems).
   - Update checklist items in the corresponding plan in [`./plans/`](file:///home/victor/antigravity/R&V/plans).
