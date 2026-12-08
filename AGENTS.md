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
  - **[`docs/playbook/`](./docs/playbook/README.md)**: Business, venture, pricing, outreach, contracts, and launch playbook modules.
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

---

## Documentation Guidelines & Maintenance Protocol
- **Doc-First Discovery**: Before analyzing code or wandering through files to figure out the structure of an unfamiliar subsystem, search documentation first (`docs/` and module-level `code.md` files).

### Ongoing Maintenance Protocol for Coding Agents & Developers:
1. **On Source File Changes (`code.md` Micro-Docs)**:
   - Whenever adding, deleting, renaming, or refactoring files in core directories, immediately update the local `code.md`.
   - Add/update clickable file links (`file:///...`), summarize responsibilities/exports, and update the Mermaid sequence or data flow diagram.
   - Alternatively, run `python ~/.gemini/config/plugins/workspace-docs/skills/workspace-docs/scripts/sync_micro_docs.py` to auto-register newly unreferenced files.
2. **On Milestone & Phase Progress (`docs/plans/`)**:
   - Check off completed deliverables in the active plan (`- [ ]` -> `- [x]`).
   - When all objectives pass verification, update the status badge to `🟢 COMPLETED` and run `python ~/.gemini/config/plugins/workspace-docs/skills/workspace-docs/scripts/manage_plans.py update <plan_name> --status completed` to sync `docs/plans/README.md`.
3. **On Cross-Cutting Architectural Shifts (`docs/systems/`)**:
   - Update `docs/systems/*.md` only when changing system topologies, introducing new services, altering database schemas, or modifying wire communication protocols. Local refactors do not require macro-doc edits.
4. **Pre-Completion Quality Gate**:
   - Run `python scripts/verify_doc_coverage.py all` (or `make lint-docs`) before reporting work complete. Never conclude a turn with unreferenced source files in core directories.

## Documentation Layer Separation & Conversation-Time Arbitration

This workspace maintains potentially overlapping documentation types. To prevent drift, circular debates, and redundant writes during conversations, adhere to these pre-compiled arbitration gotchas:

### • Arbitration: Architecture Decision Records (ADRs) ⟷ Chronological Developmental Plans
- **⚠️ The Gotcha**: When the user asks to 'plan an architectural change', the agent might dump decision trade-offs inside `docs/plans/` without creating an ADR, or insert task checkboxes into `docs/adr/`.
- **👑 Precedence / Authority**: `docs/adr/` is the SOLE authority for WHY an architectural choice was made (immutable). `docs/plans/` is the SOLE authority for HOW and WHEN it is executed (living). If a plan contradicts an accepted ADR, the ADR wins until formally superseded.
- **📐 Invariant**: ADRs (`docs/adr/`) record immutable architectural decisions. Plans (`docs/plans/`) record timestamped execution phases. Plans cross-link to ADR IDs (`> **Related ADR:** [ADR-XXXX](...)`) rather than duplicating decision rationales.
- **🤖 Conversation-Time Action**: At conversation time: If user request involves architectural design choices, split the output: author the ADR first (`docs/adr/NNNN-*.md`), then author the timestamped plan (`docs/plans/YYYY-MM-DD_*.md`) cross-linking the ADR ID. Never add checklist checkboxes to an ADR.

