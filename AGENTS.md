# AGENTS.md

Operating procedures and mandatory rules for AI agents in **R&V Studio**.

---

## 1. Core Operating Principles

1. **Doc-First Discovery**: Always inspect [`docs/`](./docs/) (including [`docs/systems/`](./docs/systems/) and [`docs/plans/`](./docs/plans/)) before reading source code or implementing changes.
2. **Context & Architecture First**: Inspect [`docs/systems/`](./docs/systems/) before reading code or implementing changes. It contains authoritative architectural patterns, domain models, integrations, and contracts.
3. **Mandatory Documentation Sync**: Keep documentation synchronized with reality. Any architectural, schema, or interface change must be immediately documented in [`docs/systems/`](./docs/systems/) and reflected in the active plan checklist in [`docs/plans/`](./docs/plans/).
4. **Sprint & Plan Alignment**: Consult [`docs/plans/README.md`](./docs/plans/README.md) for current milestones and task specifications before starting work.

---

## 2. Directory Layout & Roles

- **[`docs/`](./docs/)**: Authoritative documentation hub.
  - **[`docs/systems/`](./docs/systems/)**: Architecture diagrams, data contracts, and system designs.
  - **[`docs/plans/`](./docs/plans/)**: Sprint roadmaps, task specs (`PLAN-*.md`), and status tracking.
  - **[`docs/Web Services Venture Playbook.md`](./docs/Web%20Services%20Venture%20Playbook.md)**: Business, venture, and web services operational playbook.
- **[`supabase/`](./supabase/)**: Database migrations, DDL definitions, seed scripts, and Edge Functions ([`supabase/functions/`](./supabase/functions/)).
- **`src/`**: Vite + React 19 frontend application (pages, components, SDK services, Supabase client).

---

## 3. Database & Migration Rules (Mandatory)

1. **Single Source of Truth**: [`supabase/migrations/`](./supabase/migrations/) is the sole source of truth for database state (starting with [`20261017000001_initial_schema.sql`](./supabase/migrations/20261017000001_initial_schema.sql)). Never create or maintain loose `schema.sql` files outside migrations.
2. **Incremental Migrations**: Generate all schema changes via `npx supabase migration new <name>`. After adding migrations, update [`supabase/migrations/README.md`](./supabase/migrations/README.md) and [`docs/systems/database-schema.md`](./docs/systems/database-schema.md).
3. **No Mock Fallbacks**: Database queries and mutations must connect directly to Supabase and handle errors explicitly. Never inject fake/mock records or fall back to synthetic IDs.

---

## 4. Implementation Protocol

1. **Orient**: Check [`docs/plans/README.md`](./docs/plans/README.md) and review relevant specs in [`docs/systems/`](./docs/systems/).
2. **Implement**: Adhere to Vite, React 19, TypeScript, and Tailwind CSS best practices.
3. **Sync**: Update docs in [`docs/systems/`](./docs/systems/) and update checklist items in the active plan in [`docs/plans/`](./docs/plans/).
