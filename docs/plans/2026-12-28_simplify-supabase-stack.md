# PLAN-010: Simplify Supabase Schema Lifecycle, Edge Functions & CLI Tooling

> **Related ADR:** [ADR-0005](../adr/0005-simplify-supabase-stack.md)  
> **Amends:** [ADR-0003](../adr/0003-admin-auth-and-secure-intake-pipeline.md), [ADR-0004](../adr/0004-remove-user-roles-table-in-favor-of-app-metadata.md)

**Status:** 🟢 APPROVED  
**Owner(s):** RickSnap, VictorBravo9er  
**Created:** 2026-12-28  
**Last Updated:** 2026-12-28

---

## Objective

Reduce operational, schema, and code complexity across LocalHost Studio's Supabase stack using a strict **top-down dependency order**—every upper level is resolved and verified before downstream layers that depend on it are changed.

**Scope (Balanced Tier per ADR-0005):**

- Tighten `inbound_inquiries.status` to active states, convert all 8 constrained `TEXT + CHECK` columns to PostgreSQL `ENUM` types (adding `'other'` to `public.project_type`), replace `automation_audit_logs.pipeline_scene` with `reference_table` (`public.audit_reference_table`), and squash 10 churned migrations into 1 clean baseline migration.
- Retire redundant dump artifacts (`supabase/schemas/schema.public.sql`) and relax overly granular `COMMENT ON` rules.
- Extract shared email transport/escaping into `_shared/email.ts`, fix missing `res.ok` checks, add audit logging consistency, and remove duplicate client-side fallbacks in [`outbound.ts`](../../src/lib/services/outbound.ts).
- Declare explicit `[functions.*]` `verify_jwt` config in [`supabase/config.toml`](../../supabase/config.toml).
- Delete ~41 KB of custom Python CLI wrappers, the Docker-socket dev stack (`supabase/Dockerfile.dev`, `supabase/dev-entrypoint.sh`, `docker-compose.dev.yml`), and [`Makefile`](../../Makefile), consolidating all commands into [`package.json`](../../package.json) `scripts`.

**Explicitly Out of Scope (Optional Future ADR):**

- Merging `clients` into `inbound_inquiries`.
- Dropping `automation_audit_logs` or removing developer attribution columns (`reviewed_by`, `replied_by`, `approved_by`, `dispatched_by`).
- Consolidating the 3 admin Edge Functions into a single `admin-actions` router.

---

## Dependency Order Overview

```mermaid
flowchart TD
    L1["Level 1: Lock Decisions & Backups (ADR-0005)"]
    L2["Level 2: Database Schema, Baseline Migration, Types & config.toml"]
    L3["Level 3: Edge Functions (_shared/email.ts & Handlers)"]
    L4["Level 4: Client Validation, Services & Admin UI"]
    L5["Level 5: Tooling Harness & package.json Scripts Cleanup"]
    L6["Level 6: End-to-End Verification & Documentation Sync"]

    L1 --> L2
    L2 --> L3
    L2 --> L4
    L3 --> L4
    L2 --> L5
    L3 --> L5
    L4 --> L6
    L5 --> L6
```

> _Note:_ Level 5 only depends on the finalized migration and Edge Function layouts from Levels 2–3, so it may run in parallel with Level 4 once Levels 2 and 3 pass verification.

---

## Level 1 — Decisions, Pre-Flight Audit & Safety Backups

_Blocks → Levels 2–6. Complete all checks before touching migrations or remote state._

- [x] **1.1 Review and approve [ADR-0005](../adr/0005-simplify-supabase-stack.md)**
  - Confirm the Balanced Tier scope (keep 6 tables + 4 Edge Functions; adopt 8 enums + `reference_table`; squash migrations into a single starter file for a clean prod DB reset; drop custom Python CLI wrappers).
  - Flipped ADR-0005 status badge to `🟢 Accepted`.
- [x] **1.2 Audit non-Supabase references before deletions**
  - Confirmed `docker-compose.dev.yml` was the sole caller of `supabase/Dockerfile.dev` / `supabase/dev-entrypoint.sh` (which also contains a bare `supabase db push --include-all --yes` missing `--local` and a legacy JWT demo anon key). Per Option C, all three files will be removed in Step 5.2; `Dockerfile` and `docker-compose.yml` stay for optional Nginx preview.
  - Confirmed no `.github/workflows/`, `package.json`, or `README.md` callers invoke `scripts/deploy_edge_functions.py`, `scripts/db_dump.py`, `scripts/migrate.py`, or `scripts/_env_helper.py` (only `Makefile` and generated headers in `supabase/schemas/schema.public.sql` / `supabase/seed.sql` reference them).
- [ ] **1.3 Capture safety snapshot of remote state (optional pre-reset backup)**
  - Export any prod rows worth keeping (`clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, `portfolio_items`) before performing the full Supabase prod DB reset later.
  - Record the current list of applied remote migrations via `pnpm exec supabase migration list --linked`.

**Exit Criteria:** ADR-0005 approved, all script/Dockerfile callers identified, and any desired pre-reset backup exported.

---

## Level 2 — Database Schema, Baseline Migration, Types & `config.toml`

_Depends on Level 1. Blocks → Levels 3, 4, and 5._

- [ ] **2.1 Author the single squashed baseline migration**
  - Replace the 10 historical migration files in [`supabase/migrations/`](../../supabase/migrations/) (which include create-then-drop churn for `app_role`, `user_roles`, native `admin_user` PG role, legacy generic admin seed, and overlapping `portfolio_items` policy) with one clean timestamped baseline migration (e.g., `20261228000001_baseline_schema.sql`).
  - Include only the net final state:
    1. Extension setup (`pgcrypto` if needed for seed password hashing).
    2. 8 PostgreSQL `ENUM` types (keeping `inbound_inquiries.budget_range` as `TEXT`):
       - `public.inquiry_status`: `('request', 'replied', 'in_progress', 'completed', 'closed')`
       - `public.project_type`: `('new_app', 'upgrade_redesign', 'landing_optimization', 'site_rescue', 'other')`
       - `public.outbound_lead_status`: `('imported', 'pitch_generated', 'sent', 'responded', 'bounced')`
       - `public.outbound_pitch_status`: `('draft', 'approved', 'sent', 'rejected')`
       - `public.pitch_angle`: `('new_website_creation', 'modernization_and_upkeep')`
       - `public.portfolio_status`: `('live', 'founding-slot', 'archived')`
       - `public.audit_reference_table`: `('clients', 'inbound_inquiries', 'outbound_leads', 'outbound_pitches', 'portfolio_items')`
       - `public.audit_status`: `('success', 'failed')`
    3. Tables: `clients`, `inbound_inquiries` (`status` default `'request'::public.inquiry_status`), `outbound_leads`, `outbound_pitches`, `portfolio_items`, `automation_audit_logs` (replacing `pipeline_scene` with `reference_table public.audit_reference_table NOT NULL`).
    4. All 6 performance indexes (`idx_inbound_inquiries_client`, `idx_inbound_inquiries_status`, `idx_outbound_leads_status`, `idx_outbound_pitches_lead`, `idx_automation_audit_ref` as `(reference_table, reference_id)`, `idx_portfolio_items_published_order`).
    5. `public.is_admin()` as `SECURITY INVOKER` checking only `auth.jwt() ->> 'role' = 'service_role'` and `auth.jwt() -> 'app_metadata' ->> 'role' = 'admin_user'`.
    6. RLS enabled on all 6 tables, all 6 `"Admin full access on ..."` policies wrapped in `(SELECT public.is_admin())`, `anon` revoked from the 5 internal tables, and `"Allow public read of published portfolio items"` scoped strictly `TO anon`.
    7. Concise `COMMENT ON` statements on enums, tables, and non-obvious columns/functions only (dropping repetitive policy/index/constraint comments).
  - Do **not** embed environment-specific dev passwords or data seeds in the DDL migration — keep seeding strictly in [`supabase/seed.sql`](../../supabase/seed.sql).
- [ ] **2.2 Streamline [`supabase/seed.sql`](../../supabase/seed.sql)**
  - Keep it minimal and idempotent (`ON CONFLICT DO NOTHING`):
    - 2 seeded developer accounts (`ricksnap@localhoststudio.app`, `victorbravo9er@localhoststudio.app`) with `role = 'authenticated'` and `raw_app_meta_data = '{"role":"admin_user"}'`.
    - 3 founding client slots in `portfolio_items` (`founding-slot-1` .. `founding-slot-3`).
  - Remove any stale dumped rows or obsolete `user_roles` references.
- [ ] **2.3 Remove redundant schema dump artifact**
  - Delete `supabase/schemas/schema.public.sql` (and empty `supabase/schemas/` directory), leaving `supabase/migrations/` as the single DDL source of truth.
- [ ] **2.4 Verify clean local rebuild from scratch**
  - Run `pnpm exec supabase db reset` locally and confirm:
    - Baseline migration applies with zero errors or warnings.
    - `seed.sql` runs cleanly and is idempotent.
    - `pg_type` (all 8 enums exist with exact labels), `pg_policies`, `pg_roles` (no native `admin_user` PG role), `public.is_admin()` volatility/security mode, no `pipeline_scene` column, and seeded `auth.users` match expectations.
- [ ] **2.5 Schedule clean remote DB reset (prod)**
  - No in-place enum cast, row backfill, or `supabase migration repair` will be performed.
  - When ready to cut over prod, run a complete database reset on Supabase prod using the single starter baseline migration (all future migrations will build on top of it).
  - Verify `pnpm exec supabase migration list --linked` shows only the baseline migration aligned on both local and remote after the reset.
- [ ] **2.6 Regenerate TypeScript database types**
  - Run `pnpm exec supabase gen types typescript --local > src/lib/supabase/database.types.ts` (or `--linked` if running against remote).
  - Confirm `user_roles` / `app_role` do not appear anywhere in [`database.types.ts`](../../src/lib/supabase/database.types.ts), and all 8 new enums appear under `Database["public"]["Enums"]`.
- [ ] **2.7 Explicitly declare Edge Function JWT settings in [`supabase/config.toml`](../../supabase/config.toml)**
  - Add explicit sections documenting gateway JWT expectations:
    - `[functions.inbound-intake]` with `verify_jwt = false` (public intake endpoint, protected by server validation + honeypot).
    - `[functions.send-dev-reply]`, `[functions.generate-pitch]`, `[functions.dispatch-pitch]` with `verify_jwt = true` (reinforced inside each function by `requireAdminDev`).
  - Keep `enable_signup = false` under `[auth]` and `schema_paths = []` under `[db.migrations]`.

**Exit Criteria:** Local `db reset` succeeds on 1 baseline migration, `supabase/schemas/` is removed, `database.types.ts` is regenerated, `config.toml` explicitly documents all 4 function JWT modes, and the remote prod reset path is ready (executed in Step 2.5 / cutover).

---

## Level 3 — Edge Functions Consolidation & Hardening

_Depends on Level 2 (final schema, statuses, and `config.toml`). Blocks → Levels 4 and 5._

- [ ] **3.1 Create `supabase/functions/_shared/email.ts`**
  - Centralize everything duplicated across `inbound-intake`, `send-dev-reply`, and `dispatch-pitch`:
    - `STUDIO_DEV_EMAILS` and `STUDIO_SENDER_EMAIL` constants (read once from `Deno.env.get("RV_SENDER_EMAIL")`).
    - `escapeHtml(input: string)` helper (replaces the copy currently only inside `inbound-intake`).
    - `renderStudioEmailHtml({ heading?, bodyHtml, footerNote? })` layout wrapper with LocalHost Studio styling.
    - `sendResendEmail({ to, replyTo?, subject, html })` helper that:
      - Gracefully simulates delivery with structured log + `simulated-<timestamp>` ID when `RESEND_API_KEY` is unset.
      - Checks `res.ok` on the Resend API response and throws/returns an explicit error with HTTP status and message when delivery fails (preventing false `'sent'` / `'replied'` DB updates).
- [ ] **3.2 Keep [`_shared/adminAuth.ts`](../../supabase/functions/_shared/adminAuth.ts) lean and consistent**
  - Reuse a small `jsonResponse(body, status)` helper across functions to remove repetitive `new Response(JSON.stringify(...), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } })` blocks.
  - Ensure `createServiceClient()` validates `SUPABASE_SECRET_KEY` / `SUPABASE_SERVICE_ROLE_KEY` cleanly.
- [ ] **3.3 Update [`inbound-intake`](../../supabase/functions/inbound-intake/index.ts)**
  - Refactor to use `escapeHtml`, `renderStudioEmailHtml`, `sendResendEmail`, and `jsonResponse`.
  - Add `"other"` to `ALLOWED_PROJECT_TYPES`.
  - Keep silent honeypot (`website_hp`), field validation, email upsert into `clients`, insert into `inbound_inquiries` (`status: 'request'`), and `automation_audit_logs` write (`reference_table: 'inbound_inquiries'`, `reference_id: inquiryId`, `step: 'intake_submission'`).
  - Log `failed` audit entry if Resend throws (without rolling back the persisted inquiry, so client leads are never lost to email outages).
- [ ] **3.4 Update [`send-dev-reply`](../../supabase/functions/send-dev-reply/index.ts)**
  - Refactor to use `sendResendEmail`, `renderStudioEmailHtml`, `escapeHtml` on interpolated `body` (fixes XSS/formatting injection), and `jsonResponse`.
  - Only update `inbound_inquiries` (`status: 'replied'`, attribution columns) and log `success` (`reference_table: 'inbound_inquiries'`, `reference_id: inquiry_id`) **after** `sendResendEmail` succeeds; on failure, log `automation_audit_logs` (`status: 'failed'`) and return HTTP `502`/`500` without mutating inquiry status.
- [ ] **3.5 Update [`generate-pitch`](../../supabase/functions/generate-pitch/index.ts)**
  - Refactor responses to use `jsonResponse`.
  - Add `automation_audit_logs` entries (`reference_table: 'outbound_pitches'`, `reference_id: insertedPitch.id`, `step: 'pitch_generated'`) recording `llm_model` (`gemini-2.5-flash` vs `deterministic-engine`) and `dev.devName` for parity with the other 3 functions.
  - Keep server-side Gemini 2.5 Flash call with server-side deterministic fallback (this is the **only** place deterministic fallback belongs).
- [ ] **3.6 Update [`dispatch-pitch`](../../supabase/functions/dispatch-pitch/index.ts)**
  - Refactor to use `sendResendEmail`, `renderStudioEmailHtml`, `escapeHtml` on `pitch.body`, and `jsonResponse`.
  - Only mark `outbound_pitches` (`status: 'sent'`) and `outbound_leads` (`status: 'sent'`) **after** `sendResendEmail` succeeds, logging `reference_table: 'outbound_pitches'` and `reference_id: pitch.id`; on failure, record `error_message` on `outbound_pitches`, log `automation_audit_logs` (`status: 'failed'`), and return HTTP `502`/`500`.
- [ ] **3.7 Type-check and validate Edge Functions locally**
  - Run Deno type-check (`deno check supabase/functions/*/index.ts`) if Deno is available, or verify via `pnpm exec supabase functions serve` + test requests covering:
    - Public `inbound-intake` (valid submission, invalid fields `400`, honeypot silent `200`).
    - Admin functions reject unauthenticated (`401`) and non-admin (`403`) requests.
    - Simulated Resend delivery path when `RESEND_API_KEY` is unset.

**Exit Criteria:** Zero duplicated email boilerplate, HTML escaping and `res.ok` checks enforced on every outbound email, consistent `automation_audit_logs` coverage across all 4 functions, and local Edge Function smoke checks pass.

---

## Level 4 — Client Validation, Services & Admin UI

_Depends on Level 2 (`database.types.ts`) and Level 3 (Edge Function error contracts). Blocks → Level 6._

- [ ] **4.1 Sync [`src/lib/validations/schemas.ts`](../../src/lib/validations/schemas.ts)**
  - Add `"other"` to `InboundIntakeSchema.project_type` and confirm `InboundIntakeSchema`, `OutboundLeadCsvSchema`, and `DevReplySchema` match the baseline table enums/constraints and Edge Function payloads identically.
  - Add a shared `InquiryStatusSchema` (`z.enum(["request", "replied", "in_progress", "completed", "closed"])`) if reused across client code.
- [ ] **4.2 Simplify [`src/lib/services/inbound.ts`](../../src/lib/services/inbound.ts)**
  - Narrow `InquiryLifecycleStatus` to `Database["public"]["Enums"]["inquiry_status"]` (`"request" | "replied" | "in_progress" | "completed" | "closed"`, dropping unused `"pending_review"` and `"reviewed"`).
  - Verify `getInboundInquiriesAction`, `updateInquiryStatusAction`, `submitInboundIntakeAction`, and `sendDevReplyAction` rely on typed errors from Edge Functions rather than swallowing failures.
- [ ] **4.3 Update audit log & remove duplicate client-side fallbacks in [`src/lib/services/outbound.ts`](../../src/lib/services/outbound.ts)**
  - In `parseAndIngestCsvAction`: write `reference_table: "outbound_leads"` (`reference_id: null`) instead of `pipeline_scene: "scene_2_outbound"`.
  - In `generatePitchForLeadAction`: remove the direct client-side pitch generation & DB insert fallback (lines ~106–146). Return `{ success: false, error }` when `generate-pitch` fails so the Edge Function remains the single source of truth.
  - In `dispatchOutboundPitchAction`: remove the direct client-side `'sent'` DB update fallback (lines ~169–196). Return `{ success: false, error }` when `dispatch-pitch` fails so UI never falsely marks an unsent email as sent.
  - Check `fnData?.error` as well as `fnError` (matching `inbound.ts`).
- [ ] **4.4 Verify [`src/lib/services/portfolio.ts`](../../src/lib/services/portfolio.ts) and [`src/lib/supabase/client.ts`](../../src/lib/supabase/client.ts)**
  - Type Supabase queries against `Database` from `database.types.ts` (optional quick win: `createClient<Database>(...)`) so schema drift fails `tsc` immediately.
  - Confirm no fallback to mock data exists anywhere in `portfolio.ts`.
- [ ] **4.5 Update [`InboundIntakeForm.tsx`](../../src/components/InboundIntakeForm.tsx) & verify [`AdminPage.tsx`](../../src/pages/AdminPage.tsx) / [`HomePage.tsx`](../../src/pages/HomePage.tsx)**
  - Add the `"other"` project classification option in `InboundIntakeForm.tsx`.
  - Confirm status badge rendering and transition actions in `AdminPage.tsx` match the 5 active statuses (`request`, `replied`, `in_progress`, `completed`, `closed`) and reference `reference_table` if reading audit logs.
  - Confirm `AdminPage.tsx` displays the explicit error message in `scene2Notice` when `generate-pitch` or `dispatch-pitch` returns `{ success: false, error }`.

**Exit Criteria:** Zero duplicated Edge Function logic in `src/lib/services/`, narrowed status types compile cleanly under `tsc`, and `AdminPage.tsx` surfaces real errors cleanly.

---

## Level 5 — Tooling Harness & `package.json` Scripts Cleanup

_Depends on Level 2 (migration layout) and Level 3 (function layout). Can run in parallel with Level 4. Blocks → Level 6._

- [ ] **5.1 Remove custom Python Supabase wrappers**
  - Delete:
    - `scripts/deploy_edge_functions.py` (461 lines / 19 KB; unused `deployed.json` manifest)
    - `scripts/db_dump.py` (12.4 KB; redundant with `supabase db dump` and retired `supabase/schemas/` workflow)
    - `scripts/migrate.py` (5.8 KB; thin wrapper around `supabase db push` / `migration list`)
    - `scripts/_env_helper.py` (2.1 KB; only imported by the 3 deleted scripts)
  - Keep unrelated scripts:
    - [`scripts/generate-modern-auth-keys.mjs`](../../scripts/generate-modern-auth-keys.mjs)
    - [`scripts/setup-git-hooks.mjs`](../../scripts/setup-git-hooks.mjs)
- [ ] **5.2 Remove Docker-socket Supabase wrapper and `docker-compose.dev.yml` (Option C)**
  - Delete `supabase/Dockerfile.dev`, `supabase/dev-entrypoint.sh`, and `docker-compose.dev.yml` (removes the host Docker socket mount, bare `supabase db push` remote-DB hazard, and legacy JWT fallback key).
  - Keep `Dockerfile` and `docker-compose.yml` for optional local Nginx SPA preview (`pnpm run docker:prod`).
  - Keep `package.json` `"dev"` pure (`vite --port 3001`); run local Supabase separately via `pnpm run db:start` (or opt-in `pnpm run dev:local`).
- [ ] **5.3 Retire [`Makefile`](../../Makefile) and move commands to [`package.json`](../../package.json) `scripts`**
  - Delete `Makefile` so all commands live in a single cross-platform registry where `pnpm` resolves local `supabase` directly from `node_modules/.bin`.
  - Add concise scripts alongside existing `dev`, `build`, `preview`, `lint`, `test`, `check`, and `format`:
    - Local dev & DB: `"dev:local": "supabase start && vite --port 3001"`, `"db:start": "supabase start"`, `"db:stop": "supabase stop"`, `"db:reset": "supabase db reset"`, `"db:types": "supabase gen types typescript --local > src/lib/supabase/database.types.ts"`.
    - Remote DB & Functions: `"db:status": "supabase migration list --linked"`, `"db:push": "supabase db push"`, `"db:types:remote": "supabase gen types typescript --linked > src/lib/supabase/database.types.ts"`, `"functions:deploy": "supabase functions deploy"`.
    - Optional preview: `"docker:prod": "docker compose up --build -d"`.

**Exit Criteria:** Only `generate-modern-auth-keys.mjs` and `setup-git-hooks.mjs` remain in `scripts/`, `Makefile`, `docker-compose.dev.yml`, `supabase/Dockerfile.dev`, and `supabase/dev-entrypoint.sh` are removed, and all project/Supabase commands live in `package.json` `scripts`.

---

## Level 6 — Verification & Documentation Sync

_Depends on Levels 2, 3, 4, and 5._

- [ ] **6.1 Automated quality gates**
  - Run `pnpm run lint`, `pnpm run test`, and `pnpm run build` (`tsc && vite build`).
  - Run `pnpm run check` (Biome) if modified files need formatting/lint alignment.
- [ ] **6.2 Local end-to-end smoke test**
  - Start local Supabase (`pnpm exec supabase start`), run `pnpm exec supabase db reset`.
  - Submit an inquiry via the homepage intake form → verify `clients` + `inbound_inquiries` (`status = 'request'`) + `automation_audit_logs`.
  - Sign into `/admin` as one of the 2 seeded devs → reply to inquiry (`send-dev-reply`) → verify `status = 'replied'` + attribution + audit log.
  - Import a CSV lead → run `generate-pitch` → verify `outbound_pitches` (`status = 'draft'`) + audit log.
  - Dispatch pitch (`dispatch-pitch`) → verify `status = 'sent'` + attribution + audit log.
  - Verify public homepage still loads only published `portfolio_items` as `anon`, and `anon` queries to `clients` / `inbound_inquiries` fail with empty/denied result.
- [ ] **6.3 Remote deployment & verification**
  - Deploy updated Edge Functions via `pnpm run functions:deploy` (`supabase functions deploy`).
  - Confirm `pnpm exec supabase migration list --linked` is clean and remote Edge Functions respond as expected (`401`/`403` without admin JWT on admin routes; `400` validation error on empty `inbound-intake` payload).
- [ ] **6.4 Synchronize documentation**
  - [`docs/systems/database-schema.md`](../systems/database-schema.md): update migration references to the baseline migration, document all 8 PostgreSQL `ENUM` types (including `'other'` in `public.project_type`), replace `pipeline_scene` with `reference_table`, and add the missing `portfolio_items` column breakdown in Section 2.
  - [`docs/systems/autonomous-pipelines.md`](../systems/autonomous-pipelines.md): reflect `generate-pitch` audit logging, `reference_table` usage, `_shared/email.ts` error handling, and removal of client-side fallbacks.
  - [`docs/systems/architecture-overview.md`](../systems/architecture-overview.md) and [`README.md`](../../README.md): replace `make` commands with `pnpm` scripts and reflect removed `Makefile`, Python scripts, `docker-compose.dev.yml`, and `supabase/schemas/`.
  - [`supabase/migrations/README.md`](../../supabase/migrations/README.md): replace the 10-row history with the baseline migration and document the relaxed `COMMENT ON` guideline.
  - [`AGENTS.md`](../../AGENTS.md): update Section 3 (Database & Migration Rules) to reflect the baseline migration filename and relaxed `COMMENT ON` policy.
  - Close out `PLAN-010`: mark status `🟣 COMPLETED` and update [`docs/plans/README.md`](./README.md).
  - Verify [`docs/adr/0005-simplify-supabase-stack.md`](../adr/0005-simplify-supabase-stack.md) and [`docs/adr/README.md`](../adr/README.md) reflect `🟢 Accepted`.

---

## Rollback & Risk Mitigation

| Risk                                                                         | Impact                                      | Mitigation                                                                                                                      |
| :--------------------------------------------------------------------------- | :------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------ |
| Existing prod data lost during full DB reset                                 | Data loss on cutover                        | Export any rows worth retaining in Step 1.3 before resetting Supabase prod.                                                     |
| Baseline file modified after prod reset                                      | Drift from remote history                   | Treat the squashed baseline as immutable once pushed; put all later schema changes in new migrations.                           |
| Unintended `verify_jwt = true` blocks public `inbound-intake`                | Public intake form breaks                   | Explicitly set `verify_jwt = false` under `[functions.inbound-intake]` in `config.toml` and test anonymously in Step 6.2 & 6.3. |
| `outbound.ts` errors become visible if Edge Functions aren't running locally | Dev workflow surprise                       | Document `pnpm exec supabase start` / `functions serve` clearly in `architecture-overview.md`.                                  |
| Resend API returns non-2xx                                                   | Previously silently marked `sent`/`replied` | Fixed intentionally by `_shared/email.ts` `res.ok` check; errors surface cleanly without losing inquiries.                      |
