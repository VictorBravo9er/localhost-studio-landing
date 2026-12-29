# ADR-0005: Simplify Supabase Schema Lifecycle, Edge Functions, and CLI Tooling

**Status:** 🟢 Accepted  
**Date:** 2026-12-28  
**Deciders:** RickSnap, VictorBravo9er  
**Amends:** [ADR-0003](./0003-admin-auth-and-secure-intake-pipeline.md), [ADR-0004](./0004-remove-user-roles-table-in-favor-of-app-metadata.md)

---

## Context

**LocalHost Studio** uses Supabase for 6 small `public` tables, 2 seeded co-founder admin accounts, and 4 Deno Edge Functions. Over successive iterations (`PLAN-001` through `PLAN-009`), surrounding infrastructure and schema history accumulated disproportionate complexity:

1. **Migration Churn & Metadata Overhead**: [`supabase/migrations/`](../../supabase/migrations/) contains 10 sequential migrations where several objects were created and later removed (`public.app_role`, `public.user_roles`, native PostgreSQL `admin_user` role, the legacy single admin account, and an overly broad `portfolio_items` read policy). A standalone 15.8 KB `COMMENT ON` migration ([`20261220065500_add_database_descriptions.sql`](../../supabase/migrations/20261220065500_add_database_descriptions.sql)) and the rule requiring `COMMENT ON` updates for every index, constraint, and policy add maintenance friction without proportional value at this scale. Meanwhile, [`supabase/schemas/schema.public.sql`](../../supabase/schemas/schema.public.sql) duplicates the schema as a dump artifact while [`supabase/config.toml`](../../supabase/config.toml) leaves `schema_paths = []`.
2. **Unused Inquiry Statuses, String Checks & Ambiguous Audit Source**: `inbound_inquiries.status` permits 7 values (`request`, `pending_review`, `reviewed`, `replied`, `in_progress`, `completed`, `closed`), yet the active pipeline and [`AdminPage.tsx`](../../src/pages/AdminPage.tsx) only transition through `request` → `replied` → `in_progress` → `completed`. Constrained columns use `TEXT + CHECK` rather than PostgreSQL `ENUM` types (losing typed `Database["public"]["Enums"]` generation and Studio dropdowns), `project_type` lacks an `'other'` option, and `automation_audit_logs.pipeline_scene` (`scene_1_inbound` / `scene_2_outbound`) cannot identify which table `reference_id` points to (`scene_2_outbound` logs both `outbound_pitches` IDs and `outbound_leads` CSV batch inserts with `reference_id = NULL`).
3. **Duplicated Edge Function & Client Fallback Logic**: [`send-dev-reply`](../../supabase/functions/send-dev-reply/index.ts) and [`dispatch-pitch`](../../supabase/functions/dispatch-pitch/index.ts) duplicate Resend email framing and omit both `res.ok` response checks and HTML escaping. In the frontend, [`outbound.ts`](../../src/lib/services/outbound.ts) silently falls back to direct client-side pitch generation and status updates when Edge Functions fail, mirroring server logic and masking deployment issues (contrary to the server-authoritative pattern established in [ADR-0003](./0003-admin-auth-and-secure-intake-pipeline.md)).
4. **Over-Engineered Tooling Harness**: [`scripts/`](../../scripts/) maintains ~41 KB of custom Python CLI wrappers ([`deploy_edge_functions.py`](../../scripts/deploy_edge_functions.py), [`db_dump.py`](../../scripts/db_dump.py), [`migrate.py`](../../scripts/migrate.py), [`_env_helper.py`](../../scripts/_env_helper.py))—including threaded deployment, SHA hashing, and a `deployed.json` manifest that is not tracked—alongside a Docker-in-Docker wrapper ([`supabase/Dockerfile.dev`](../../supabase/Dockerfile.dev), [`supabase/dev-entrypoint.sh`](../../supabase/dev-entrypoint.sh)) and 20+ [`Makefile`](../../Makefile) targets wrapping the official `supabase` CLI that is already installed in `package.json` `devDependencies`.

---

## Decision

Adopt the **Balanced Simplification** architecture across four boundaries while preserving the security invariants of [ADR-0003](./0003-admin-auth-and-secure-intake-pipeline.md) and [ADR-0004](./0004-remove-user-roles-table-in-favor-of-app-metadata.md) (two-user `app_metadata.role = 'admin_user'` JWT auth, Edge-only public intake, zero `anon` PII access):

1. **Keep Core 6-Table Model, Adopt Custom Enums & Clarify Audit Target**:
   - Retain `clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, `portfolio_items`, and `automation_audit_logs` to avoid disruptive UI and relational rewrites.
   - Replace the 8 constrained `TEXT + CHECK` columns with explicit PostgreSQL `ENUM` types (keeping `inbound_inquiries.budget_range` as `TEXT` since pricing tiers evolve frequently):
     - `public.inquiry_status`: `'request'`, `'replied'`, `'in_progress'`, `'completed'`, `'closed'` (removing unused `'pending_review'` and `'reviewed'`).
     - `public.project_type`: `'new_app'`, `'upgrade_redesign'`, `'landing_optimization'`, `'site_rescue'`, `'other'`.
     - `public.outbound_lead_status`: `'imported'`, `'pitch_generated'`, `'sent'`, `'responded'`, `'bounced'`.
     - `public.outbound_pitch_status`: `'draft'`, `'approved'`, `'sent'`, `'rejected'`.
     - `public.pitch_angle`: `'new_website_creation'`, `'modernization_and_upkeep'`.
     - `public.portfolio_status`: `'live'`, `'founding-slot'`, `'archived'`.
     - `public.audit_reference_table`: `'clients'`, `'inbound_inquiries'`, `'outbound_leads'`, `'outbound_pitches'`, `'portfolio_items'`.
     - `public.audit_status`: `'success'`, `'failed'`.
   - Replace `automation_audit_logs.pipeline_scene` with `reference_table` (`public.audit_reference_table NOT NULL`) so every audit entry explicitly identifies the table referenced by `reference_id` (batch operations such as `csv_ingestion` log `reference_table = 'outbound_leads'` with `reference_id = NULL`), and replace `idx_automation_audit_ref` with a composite index on `(reference_table, reference_id)`.
2. **Squash Migrations & Retire Redundant Schema Dumps**:
   - Consolidate the 10 churned migrations into a single clean baseline migration representing the exact final schema, RLS policies, and `public.is_admin()` helper.
   - Remove the stale `supabase/schemas/schema.public.sql` dump artifact; keep [`supabase/migrations/`](../../supabase/migrations/) as the sole DDL source of truth and [`supabase/seed.sql`](../../supabase/seed.sql) strictly for local seed data (2 dev admin accounts + 3 founding portfolio slots).
   - Relax the `COMMENT ON` convention from every index/constraint/policy to tables and non-obvious columns or functions only.
3. **Keep 4 Edge Functions, Centralize Shared Email Logic & Remove Client Fallbacks**:
   - Retain the 4 single-responsibility Edge Functions (`inbound-intake`, `send-dev-reply`, `generate-pitch`, `dispatch-pitch`) for clean auth and routing boundaries.
   - Extract shared Resend delivery, HTML escaping, email layout framing, and strict `res.ok` error checking into `supabase/functions/_shared/email.ts`.
   - Remove the duplicated client-side deterministic fallback writes from [`outbound.ts`](../../src/lib/services/outbound.ts) so Edge Functions are the sole authority for pitch generation and email dispatch; surface explicit errors on failure.
   - Explicitly declare `[functions.<name>]` `verify_jwt` behavior in [`supabase/config.toml`](../../supabase/config.toml) so public (`inbound-intake`) vs. authenticated routes are self-documenting.
4. **Replace Custom Python Supabase Wrappers with Direct CLI Calls**:
   - Remove `scripts/deploy_edge_functions.py`, `scripts/db_dump.py`, `scripts/migrate.py`, and `scripts/_env_helper.py` in favor of direct `supabase` CLI calls.
   - Remove the Docker-socket Supabase wrapper and dev Compose override (`supabase/Dockerfile.dev`, `supabase/dev-entrypoint.sh`, and `docker-compose.dev.yml`), which also eliminates the `supabase db push` (missing `--local`) remote-DB hazard and legacy fallback key. Local dev runs directly via `pnpm exec supabase start` + `pnpm run dev` (keeping `Dockerfile` and `docker-compose.yml` for optional Nginx SPA preview only).
   - Keep unrelated repo scripts ([`generate-modern-auth-keys.mjs`](../../scripts/generate-modern-auth-keys.mjs), [`setup-git-hooks.mjs`](../../scripts/setup-git-hooks.mjs)).
   - Retire `Makefile` and move the thin Supabase & Docker preview commands directly into [`package.json`](../../package.json) `scripts` (where `node_modules/.bin` resolves `supabase` natively across platforms without `make`).

### Alternatives Considered

- **Conservative (tooling & bugfixes only)**: Leaves the 10 churned migrations and unused statuses in place; lowest risk, but keeps the schema history noisy.
- **Aggressive (flatten `clients`, drop `automation_audit_logs`, merge 3 admin functions into 1 router)**: Achieves maximum minimalism, but requires broader rewrites across [`AdminPage.tsx`](../../src/pages/AdminPage.tsx), service types, and audit logging. Deferred unless future maintenance pain justifies a follow-up ADR.

---

## Consequences

- **Positive**: Dramatically smaller operational surface area (~41 KB less custom Python tooling); single readable baseline migration with zero create-then-drop churn; strongly typed `Database["public"]["Enums"]` across TypeScript and Supabase Studio; unambiguous audit log table targeting via `reference_table`; reliable Resend error handling and XSS-safe HTML emails; no silent drift between client fallbacks and Edge Functions; explicit JWT routing in `config.toml`.
- **Trade-offs**: Because a complete database reset will be performed on Supabase prod after squashing, no in-place enum cast, row backfill, or `supabase migration repair` is required; any existing prod data to preserve must be exported beforehand and re-seeded/restored after the reset. PostgreSQL allows `ADD VALUE` on enums, but removing or renaming values later requires recreating the type. Removing `outbound.ts` client fallbacks means outbound pitch generation and dispatch require deployed/running Edge Functions in local dev and production (matching `inbound-intake`).
- **Deferred Decisions**: Flattening `clients` into `inbound_inquiries`, dropping `automation_audit_logs`, removing attribution columns, or merging the 3 admin Edge Functions into a single `admin-actions` router are intentionally excluded from this ADR.
