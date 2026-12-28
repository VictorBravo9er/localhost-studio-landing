# PLAN-010: Simplify Supabase Schema Lifecycle, Edge Functions & CLI Tooling

> **Related ADR:** [ADR-0005](../adr/0005-simplify-supabase-stack.md)  
> **Amends:** [ADR-0003](../adr/0003-admin-auth-and-secure-intake-pipeline.md), [ADR-0004](../adr/0004-remove-user-roles-table-in-favor-of-app-metadata.md)

**Status:** 🟣 COMPLETED  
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
- [x] **1.3 Capture safety snapshot of remote state (optional pre-reset backup)**
  - Exported all 6 `public` tables and non-secret `auth.users` metadata from prod (`nxwdnupojgudwlpyllvc`) via `supabase db query --remote --read-only` to local conversation scratch backup (`pre-reset-backup-2026-12-28.json`, excluded from git): 5 test `clients` / 5 `inbound_inquiries` (all `2026-11-04`, `status: 'pending_review'`), 0 `outbound_leads`, 0 `outbound_pitches`, 3 default `portfolio_items` (`founding-slot-1`..`3`), 5 `automation_audit_logs`, and 2 co-founder `auth.users` accounts (`ricksnap@localhoststudio.app`, `victorbravo9er@localhoststudio.app`).
  - Recorded applied remote migrations via `pnpm exec supabase migration list --linked` (CLI notes `--linked` is deprecated in favor of `--remote` in v3.7.0+): all 10 migrations (`20261017000001`, `20261104163314`, `20261104172932`, `20261104172934`, `20261208214100`, `20261211173900`, `20261220065400`, `20261220065500`, `20261221153032`, `20261221153900`) are aligned 1:1 between local and remote.

**Exit Criteria:** ADR-0005 approved, all script/Dockerfile callers identified, and any desired pre-reset backup exported.

---

## Level 2 — Database Schema, Baseline Migration, Types & `config.toml`

_Depends on Level 1. Blocks → Levels 3, 4, and 5._

- [x] **2.1 Author the single squashed baseline migration**
  - Replaced the 10 historical migration files in [`supabase/migrations/`](../../supabase/migrations/) with [`20261228000001_baseline_schema.sql`](../../supabase/migrations/20261228000001_baseline_schema.sql).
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
- [x] **2.2 Streamline [`supabase/seed.sql`](../../supabase/seed.sql)**
  - Replaced pg_dump boilerplate, `SET session_replication_role = replica;`, legacy `admin@localhoststudio.app` deletion, and the 5 stale test rows (`pipeline_scene` / `'pending_review'`) with a minimal idempotent seed: 3 founding client slots in `public.portfolio_items` (`ON CONFLICT (slug) DO NOTHING`) and 2 developer admin accounts in `auth.users` / `auth.identities` (`role = 'authenticated'`, `raw_app_meta_data.role = 'admin_user'`).
- [x] **2.3 Remove redundant schema dump artifact**
  - Deleted `supabase/schemas/schema.public.sql` and empty `supabase/schemas/` directory; [`supabase/migrations/`](../../supabase/migrations/) is now the single DDL source of truth.
- [x] **2.4 Verify clean rebuild from scratch**
  - Verified against the reset remote database (`nxwdnupojgudwlpyllvc`) via `supabase migration list --remote` and `supabase db query --remote --read-only` (local Docker container is not running):
    - Only baseline migration `20261228000001` is applied and aligned 1:1 between local and remote.
    - All 8 enums exist with exact labels, exact 6 tables exist, `has_pipeline_scene = false`, `has_reference_table = true`, `has_admin_pg_role = false`, `public.is_admin()` is `SECURITY INVOKER` + `STABLE` (`prosecdef = false`, `provolatile = 's'`), all 6 `idx_*` indexes and 7 RLS policies match.
    - Privilege hardening confirmed: `anon_portfolio_insert = false`, `anon_portfolio_select = true`, `anon_clients_select = false`.
    - `seed.sql` still needs to be applied (`row_counts`: `portfolio_items = 0`, `auth_users = 0`, `clients = 0`) because the prior `seed.sql` failed during reset.
- [x] **2.5 Complete remote prod seeding (reset done; does not block Levels 3–5)**
  - Remote prod DB reset and baseline migration `20261228000001` are aligned (`pnpm exec supabase migration list --remote`).
  - Seeded prod (`nxwdnupojgudwlpyllvc`) explicitly: inserted the 3 published `founding-slot` rows (`founding-slot-1`..`3`) into `public.portfolio_items` and created the 2 confirmed admin accounts with `app_metadata.role = 'admin_user'`, email identities, and random CSPRNG password hashes (never reusing the local `seed.sql` default password):
    - `a0000000-0000-0000-0000-000000000002` — `Rupam Krishna Bharali` (`rupam.krishna999@gmail.com`, replaces `ricksnap@localhoststudio.app`)
    - `a0000000-0000-0000-0000-000000000003` — `Vikramjit Borah` (`vikramjitborah@gmail.com`, replaces `victorbravo9er@localhoststudio.app`)
  - Updated auth/backend allowlists and display names (`supabase/seed.sql`, `src/components/AdminLoginGate.tsx`, `supabase/functions/_shared/adminAuth.ts`, and `STUDIO_DEV_EMAILS` in `dispatch-pitch`, `inbound-intake`, `send-dev-reply`) while keeping public brand copy/signatures as `RickSnap` & `VictorBravo9er`.
  - **Local seed updated:** founding slots localized to Upper Assam (`Sibsagar`, `Dibrugarh`, `Jorhat, Assam`) in both [`supabase/seed.sql`](../../supabase/seed.sql) and remote prod `public.portfolio_items`.
  - **Pending user action before 6.3/6.2 login:** send password recovery emails or set real passwords for both accounts in Supabase Studio Authentication.
- [x] **2.6 Regenerate TypeScript database types**
  - Ran `pnpm exec supabase gen types typescript --remote --schema public` into [`src/lib/supabase/database.types.ts`](../../src/lib/supabase/database.types.ts) and formatted with Biome.
  - Confirmed `user_roles` / `app_role` / `pipeline_scene` do not appear anywhere in [`database.types.ts`](../../src/lib/supabase/database.types.ts), `automation_audit_logs` uses `reference_table`, and all 8 enums appear under `Database["public"]["Enums"]` (including `'other'` in `project_type`).
- [x] **2.7 Explicitly declare Edge Function JWT settings in [`supabase/config.toml`](../../supabase/config.toml)**
  - Added explicit sections documenting gateway JWT expectations:
    - `[functions.inbound-intake]` with `verify_jwt = false` (public intake endpoint, protected by server validation + honeypot).
    - `[functions.send-dev-reply]`, `[functions.generate-pitch]`, `[functions.dispatch-pitch]` with `verify_jwt = true` (reinforced inside each function by `requireAdminDev`).
  - Verified `enable_signup = false` under `[auth]` and `schema_paths = []` under `[db.migrations]`.

**Exit Criteria:** Remote prod reset succeeds on 1 baseline migration (`20261228000001`), `supabase/schemas/` is removed, `database.types.ts` is regenerated, `config.toml` explicitly documents all 4 function JWT modes, and prod seeding (**2.5**) is completed before authenticated smoke tests (**6.3**).

---

## Level 3 — Edge Functions Consolidation & Hardening

_Depends on Level 2 (final schema, statuses, and `config.toml`). Blocks → Levels 4 and 5._

- [x] **3.1 Create `supabase/functions/_shared/email.ts`**
  - Centralize everything duplicated across `inbound-intake`, `send-dev-reply`, and `dispatch-pitch`:
    - `STUDIO_DEV_EMAILS` (`["rupam.krishna999@gmail.com", "vikramjitborah@gmail.com", "hello@localhoststudio.app"]`), explicit `STUDIO_REPLY_TO_EMAIL = "hello@localhoststudio.app"` (replaces positional `STUDIO_DEV_EMAILS[2]`), and `STUDIO_SENDER_EMAIL` (read once from `Deno.env.get("RV_SENDER_EMAIL")`).
    - `escapeHtml(input: string)` helper (replaces the copy currently only inside `inbound-intake`).
    - `renderStudioEmailHtml({ heading?, bodyHtml, footerNote? })` layout wrapper with LocalHost Studio styling (email HTML signatures updated to `Rupam Krishna Bharali & Vikramjit Borah` in Step **4.5**).
    - `sendResendEmail({ to, replyTo?, subject, html })` helper that:
      - Gracefully simulates delivery with structured log + `simulated-<timestamp>` ID when `RESEND_API_KEY` is unset.
      - Checks `res.ok` on the Resend API response and throws/returns an explicit error with HTTP status and message when delivery fails (preventing false `'sent'` / `'replied'` DB updates).
- [x] **3.2 Keep [`_shared/adminAuth.ts`](../../supabase/functions/_shared/adminAuth.ts) lean and consistent**
  - Reuse a small `jsonResponse(body, status)` helper across functions to remove repetitive `new Response(JSON.stringify(...), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } })` blocks.
  - Ensure `createServiceClient()` validates `SUPABASE_SECRET_KEY` / `SUPABASE_SERVICE_ROLE_KEY` cleanly.
- [x] **3.3 Update [`inbound-intake`](../../supabase/functions/inbound-intake/index.ts)**
  - Refactor to use `escapeHtml`, `renderStudioEmailHtml`, `sendResendEmail`, and `jsonResponse`.
  - Add `"other"` to `ALLOWED_PROJECT_TYPES`.
  - Keep silent honeypot (`website_hp`), field validation, email upsert into `clients`, insert into `inbound_inquiries` (`status: 'request'`), and `automation_audit_logs` write (`reference_table: 'inbound_inquiries'`, `reference_id: inquiryId`, `step: 'intake_submission'`).
  - Log `failed` audit entry if Resend throws (without rolling back the persisted inquiry, so client leads are never lost to email outages).
- [x] **3.4 Update [`send-dev-reply`](../../supabase/functions/send-dev-reply/index.ts)**
  - Refactor to use `sendResendEmail`, `renderStudioEmailHtml`, `escapeHtml` on interpolated `body` (fixes XSS/formatting injection), and `jsonResponse`.
  - Only update `inbound_inquiries` (`status: 'replied'`, attribution columns) and log `success` (`reference_table: 'inbound_inquiries'`, `reference_id: inquiry_id`) **after** `sendResendEmail` succeeds; on failure, log `automation_audit_logs` (`status: 'failed'`) and return HTTP `502`/`500` without mutating inquiry status.
- [x] **3.5 Update [`generate-pitch`](../../supabase/functions/generate-pitch/index.ts)**
  - Refactor responses to use `jsonResponse`.
  - Add `automation_audit_logs` entries (`reference_table: 'outbound_pitches'`, `reference_id: insertedPitch.id`, `step: 'pitch_generated'`) recording `llm_model` (`gemini-2.5-flash` vs `deterministic-engine`) and `dev.devName` for parity with the other 3 functions.
  - Keep server-side Gemini 2.5 Flash call with server-side deterministic fallback (this is the **only** place deterministic fallback belongs).
- [x] **3.6 Update [`dispatch-pitch`](../../supabase/functions/dispatch-pitch/index.ts)**
  - Refactor to use `sendResendEmail`, `renderStudioEmailHtml`, `escapeHtml` on `pitch.body`, and `jsonResponse`.
  - Only mark `outbound_pitches` (`status: 'sent'`) and `outbound_leads` (`status: 'sent'`) **after** `sendResendEmail` succeeds, logging `reference_table: 'outbound_pitches'` and `reference_id: pitch.id`; on failure, record `error_message` on `outbound_pitches`, log `automation_audit_logs` (`status: 'failed'`), and return HTTP `502`/`500`.
- [x] **3.7 Type-check and validate Edge Functions**
  - Passed `deno check --config supabase/functions/deno.jsonc supabase/functions/*/index.ts supabase/functions/_shared/*.ts` (Deno `2.9.10`, exit code `0`). Passing `--config supabase/functions/deno.jsonc` avoids resolving JSR/npm dependencies against root `package.json` `node_modules`.
  - Local Docker daemon is not running (`unix:///var/run/docker.sock` unavailable), so verified all 4 handlers directly via an ephemeral Deno mock harness (covering `inbound-intake` `OPTIONS`, honeypot silent `200`, invalid `400`, valid `"other"` + simulated Resend, and Resend `429` lead preservation + `failed` audit; admin `401` unauthenticated / `403` non-admin rejection across `send-dev-reply`, `generate-pitch`, and `dispatch-pitch`; HTML escaping; simulated Resend delivery when `RESEND_API_KEY` is unset; `502` without status mutation on Resend failure; and `reference_table` audit logs).
  - Notes: `deno lint --config supabase/functions/deno.jsonc supabase/functions/` flagged 1 `no-import-prefix` issue in [`_shared/adminAuth.ts`](../../supabase/functions/_shared/adminAuth.ts) (`jsr:@supabase/supabase-js@2`), resolved by mapping `@supabase/supabase-js` in [`deno.jsonc`](../../supabase/functions/deno.jsonc); `deno check` generated `supabase/functions/deno.lock`. Live HTTP smoke checks against deployed functions remain in **6.2** / **6.3** (remote prod still runs pre-refactor versions until deployed).

**Exit Criteria:** Zero duplicated email boilerplate, HTML escaping and `res.ok` checks enforced on every outbound email, consistent `automation_audit_logs` coverage across all 4 functions, and local Edge Function smoke checks pass.

---

## Level 4 — Client Validation, Services & Admin UI

_Depends on Level 2 (`database.types.ts`) and Level 3 (Edge Function error contracts). Blocks → Level 6._

- [x] **4.1 Sync [`src/lib/validations/schemas.ts`](../../src/lib/validations/schemas.ts)**
  - Add `"other"` to `InboundIntakeSchema.project_type` and confirm `InboundIntakeSchema`, `OutboundLeadCsvSchema`, and `DevReplySchema` match the baseline table enums/constraints and Edge Function payloads identically.
  - Add a shared `InquiryStatusSchema` (`z.enum(["request", "replied", "in_progress", "completed", "closed"])`) if reused across client code.
  - Add test coverage for `"other"` in [`src/lib/validations/schemas.test.ts`](../../src/lib/validations/schemas.test.ts).
- [x] **4.2 Simplify [`src/lib/services/inbound.ts`](../../src/lib/services/inbound.ts)**
  - Narrow `InquiryLifecycleStatus` to `Database["public"]["Enums"]["inquiry_status"]` (`"request" | "replied" | "in_progress" | "completed" | "closed"`, dropping unused `"pending_review"` and `"reviewed"`).
  - Verify `getInboundInquiriesAction`, `updateInquiryStatusAction`, `submitInboundIntakeAction`, and `sendDevReplyAction` rely on typed errors from Edge Functions rather than swallowing failures.
- [x] **4.3 Update audit log & remove duplicate client-side fallbacks in [`src/lib/services/outbound.ts`](../../src/lib/services/outbound.ts)**
  - In `parseAndIngestCsvAction`: write `reference_table: "outbound_leads"` (`reference_id: null`) instead of `pipeline_scene: "scene_2_outbound"`.
  - In `generatePitchForLeadAction`: remove the direct client-side pitch generation & DB insert fallback (lines ~106–146). Return `{ success: false, error }` when `generate-pitch` fails so the Edge Function remains the single source of truth.
  - In `dispatchOutboundPitchAction`: remove the direct client-side `'sent'` DB update fallback (lines ~169–196). Return `{ success: false, error }` when `dispatch-pitch` fails so UI never falsely marks an unsent email as sent.
  - Check `fnData?.error` as well as `fnError` (matching `inbound.ts`).
- [x] **4.4 Verify [`src/lib/services/portfolio.ts`](../../src/lib/services/portfolio.ts) and [`src/lib/supabase/client.ts`](../../src/lib/supabase/client.ts)**
  - Type Supabase queries against `Database` from `database.types.ts` (`createClient<Database>(...)`) so schema drift fails `tsc` immediately.
  - Derive `portfolio.ts` status type from `Database["public"]["Enums"]["portfolio_status"]`.
  - Confirm no fallback to mock data exists anywhere in `portfolio.ts`.
  - Confirm `createClient<Database>` (Step **4.4**) surfaces no errors once `inbound.ts` drops `"pending_review" | "reviewed"` and `outbound.ts` replaces `pipeline_scene` with `reference_table`.
- [x] **4.5 Update [`InboundIntakeForm.tsx`](../../src/components/InboundIntakeForm.tsx) & verify [`AdminPage.tsx`](../../src/pages/AdminPage.tsx) / [`HomePage.tsx`](../../src/pages/HomePage.tsx)**
  - Add the `"other"` project classification option in `InboundIntakeForm.tsx`, localize US placeholder examples to Upper Assam, and update confirmation copy to real developer names.
  - Align the default reply draft and queue subtitle in `AdminPage.tsx` (plus `STUDIO_EMAIL_SIGNATURE_HTML`, `inbound-intake` footer, and `generate-pitch` prompt/fallback) to use real developer names (`Rupam Krishna Bharali` and `Vikramjit Borah`) and emails (`rupam.krishna999@gmail.com`, `vikramjitborah@gmail.com`).
  - Confirm status badge rendering and transition actions in `AdminPage.tsx` match the 5 active statuses (`request`, `replied`, `in_progress`, `completed`, `closed`) and reference `reference_table` if reading audit logs.
  - Confirm `AdminPage.tsx` displays the explicit error message in `scene2Notice` when `generate-pitch` or `dispatch-pitch` returns `{ success: false, error }`.

**Exit Criteria:** Zero duplicated Edge Function logic in `src/lib/services/`, narrowed status types compile cleanly under `tsc`, and `AdminPage.tsx` surfaces real errors cleanly.

---

## Level 5 — Tooling Harness & `package.json` Scripts Cleanup

_Depends on Level 2 (migration layout) and Level 3 (function layout). Can run in parallel with Level 4. Blocks → Level 6._

- [x] **5.1 Remove custom Python Supabase wrappers**
  - Delete:
    - `scripts/deploy_edge_functions.py` (461 lines / 19 KB; unused `deployed.json` manifest)
    - `scripts/db_dump.py` (12.4 KB; redundant with `supabase db dump` and retired `supabase/schemas/` workflow)
    - `scripts/migrate.py` (5.8 KB; thin wrapper around `supabase db push` / `migration list`)
    - `scripts/_env_helper.py` (2.1 KB; only imported by the 3 deleted scripts)
    - `scripts/__pycache__/` (leftover Python bytecode)
  - Keep unrelated scripts:
    - [`scripts/generate-modern-auth-keys.mjs`](../../scripts/generate-modern-auth-keys.mjs)
    - [`scripts/setup-git-hooks.mjs`](../../scripts/setup-git-hooks.mjs)
- [x] **5.2 Remove Docker-socket Supabase wrapper and `docker-compose.dev.yml` (Option C)**
  - Delete `supabase/Dockerfile.dev`, `supabase/dev-entrypoint.sh`, and `docker-compose.dev.yml` (removes the host Docker socket mount, bare `supabase db push` remote-DB hazard, and legacy JWT fallback key).
  - Keep `Dockerfile` and `docker-compose.yml` for optional local Nginx SPA preview (`pnpm run docker:prod`).
  - Keep `package.json` `"dev"` pure (`vite --port 3001`); run local Supabase separately via `pnpm run db:start` (or opt-in `pnpm run dev:local`).
- [x] **5.3 Retire [`Makefile`](../../Makefile) and move commands to [`package.json`](../../package.json) `scripts`**
  - Delete `Makefile` so all commands live in a single cross-platform registry where `pnpm` resolves local `supabase` directly from `node_modules/.bin`.
  - Add concise scripts alongside existing `dev`, `build`, `preview`, `lint`, `test`, `check`, and `format`:
    - Local dev & DB: `"dev:local": "supabase start && vite --port 3001"`, `"db:start": "supabase start"`, `"db:stop": "supabase stop"`, `"db:reset": "supabase db reset"`, `"db:types": "supabase gen types typescript --local --schema public > src/lib/supabase/database.types.ts && biome format --write src/lib/supabase/database.types.ts"`.
    - Remote DB & Functions: `"db:status": "supabase migration list --remote"`, `"db:push": "supabase db push --remote"`, `"db:types:remote": "supabase gen types typescript --remote --schema public > src/lib/supabase/database.types.ts && biome format --write src/lib/supabase/database.types.ts"`, `"functions:check": "deno check --config supabase/functions/deno.jsonc supabase/functions/*/index.ts supabase/functions/_shared/*.ts"`, `"functions:deploy": "supabase functions deploy"`.
    - Optional preview: `"docker:prod": "docker compose up --build -d"`.

**Exit Criteria:** Only `generate-modern-auth-keys.mjs` and `setup-git-hooks.mjs` remain in `scripts/`, `Makefile`, `docker-compose.dev.yml`, `supabase/Dockerfile.dev`, and `supabase/dev-entrypoint.sh` are removed, and all project/Supabase commands live in `package.json` `scripts`.

---

## Level 6 — Verification & Documentation Sync

_Depends on Levels 2, 3, 4, and 5._

- [x] **6.1 Automated quality gates**
  - Passed `pnpm run check` (Biome, 74 files), `pnpm run lint` (ESLint), `pnpm run test` (Vitest, 6/6), `pnpm run build` (`tsc && vite build`), and `pnpm run functions:check` (Deno `2.9.10` + `deno lint`).
- [x] **6.2 Remote deployment & verification** _(runs before E2E smoke test since local Docker is not running)_
  - Deployed all 4 Edge Functions (`inbound-intake`, `send-dev-reply`, `generate-pitch`, `dispatch-pitch`, all `ACTIVE` v4) to `nxwdnupojgudwlpyllvc`.
  - Confirmed `supabase/config.toml` JWT modes are active (`inbound-intake`: `verify_jwt = false`; admin 3: `verify_jwt = true`), `pnpm run db:status` shows `20261228000001` aligned 1:1, and live probes return `400` (`{"success":false,"error":"Missing or invalid required inquiry fields"}`) on empty `inbound-intake` payload and `401` (`UNAUTHORIZED_NO_AUTH_HEADER`) on the 3 admin routes.
- [x] **6.3 End-to-end smoke test (remote post-deploy or local Docker)**
  - Verified full E2E lifecycle against the local Docker Supabase stack (`pnpm exec supabase start` + `pnpm exec supabase db reset --yes` on `20261228000001_baseline_schema.sql` and `supabase/seed.sql` + `pnpm exec supabase functions serve`, `supabase-edge-runtime-1.82.0`):
    - Anonymous `portfolio_items` read returned 3 published founding slots (`founding-slot-1`..`3`); anonymous reads to `clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, and `automation_audit_logs` failed with `42501` both before and after populating records.
    - `inbound-intake` (`verify_jwt = false`): honeypot returned `200` without DB write, invalid payload returned `400`, valid `"other"` inquiry created `clients` + `inbound_inquiries` (`status = 'request'`, `project_type = 'other'`) + `automation_audit_logs` (`reference_table = 'inbound_inquiries'`, `step = 'intake_submission'`, `status = 'success'`).
    - Admin Edge Functions (`verify_jwt = true`): unauthenticated requests to `send-dev-reply`, `generate-pitch`, and `dispatch-pitch` returned `401`.
    - Authenticated as seeded admin `rupam.krishna999@gmail.com` (`app_metadata.role = 'admin_user'`): `send-dev-reply` updated `inbound_inquiries` (`status = 'replied'`, `replied_by`, `reviewed_by`) and logged `dev_reply_dispatched` (`status = 'success'`); CSV lead insert + `csv_ingestion` audit log + `generate-pitch` created `outbound_pitches` (`status = 'draft'`, `llm_model = 'deterministic-engine'`) and logged `pitch_generated` (`status = 'success'`); `dispatch-pitch` updated pitch and lead to `status = 'sent'` with attribution and logged `outbound_pitch_dispatched` (`status = 'success'`). Edge Function logs confirmed `_shared/email.ts` simulated Resend delivery (`resend_email_simulated`) for all 3 email steps.
  - Confirmed non-destructively on remote prod (`nxwdnupojgudwlpyllvc`) that `anon` retains `SELECT`-only access on `public.portfolio_items` and zero `SELECT`/`INSERT` privileges on the 5 internal tables.
  - **Note:** Remote `/admin` sign-in still requires setting real passwords or sending recovery emails for `rupam.krishna999@gmail.com` and `vikramjitborah@gmail.com` in Supabase Studio (`last_sign_in_at` and `recovery_sent_at` are currently `null`).
- [x] **6.4 Synchronize documentation**
  - [x] [`docs/systems/database-schema.md`](../systems/database-schema.md): updated migration references to [`20261228000001_baseline_schema.sql`](../../supabase/migrations/20261228000001_baseline_schema.sql), documented all 8 PostgreSQL `ENUM` types (including `'other'` in `public.project_type`), narrowed `inquiry_status` (removed `pending_review`/`reviewed`), replaced `pipeline_scene` with `reference_table`, and added the `portfolio_items` column breakdown.
  - [x] [`docs/systems/autonomous-pipelines.md`](../systems/autonomous-pipelines.md): replaced stale `Next.js` and USD budget ranges with Vite/React and INR tiers, added `'other'` to `project_type`, clarified public brand vs. internal operators (`Rupam Krishna Bharali & Vikramjit Borah`), and documented `_shared/email.ts`, `generate-pitch` audit logging, `reference_table`, and removal of client-side fallbacks.
  - [x] [`docs/systems/architecture-overview.md`](../systems/architecture-overview.md) and [`README.md`](../../README.md): replaced `make` commands with `pnpm` scripts (including `functions:check`), removed references to the 4 deleted Python scripts / `docker-compose.dev.yml` / `supabase/schemas/`, updated internal operator names, and documented production admin password setup steps (Section 6).
  - [x] [`supabase/migrations/README.md`](../../supabase/migrations/README.md): replaced the 10-row history with the baseline migration (`20261228000001_baseline_schema.sql`), switched commands to `pnpm exec supabase`, and documented the relaxed `COMMENT ON` guideline.
  - [x] [`AGENTS.md`](../../AGENTS.md): updated Section 3 (Database & Migration Rules) to reflect [`20261228000001_baseline_schema.sql`](../../supabase/migrations/20261228000001_baseline_schema.sql) and the relaxed `COMMENT ON` policy.
  - [x] [`.env.example`](../../.env.example) and [`.env.dev.example`](../../.env.dev.example): removed stale `scripts/*.py` references and updated `RICKSNAP_EMAIL` / `VICTORBRAVO9ER_EMAIL` (`DEV_` prefixed in `.env.dev.example`) to `rupam.krishna999@gmail.com` / `vikramjitborah@gmail.com`.
  - [x] Closed out `PLAN-010`: marked status `🟣 COMPLETED` and updated [`docs/plans/README.md`](./README.md).
  - [x] Verified [`docs/adr/0005-simplify-supabase-stack.md`](../adr/0005-simplify-supabase-stack.md) and [`docs/adr/README.md`](../adr/README.md) reflect `🟢 Accepted`.

---

## Rollback & Risk Mitigation

| Risk                                                                         | Impact                                      | Mitigation                                                                                                                                               |
| :--------------------------------------------------------------------------- | :------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Existing prod data lost during full DB reset                                 | Data loss on cutover (resolved)             | Snapshot captured in 1.3 (`pre-reset-backup-2026-12-28.json`); prod reset completed (only test rows existed).                                            |
| Baseline file modified after prod reset                                      | Drift from remote history                   | Treat the squashed baseline as immutable once pushed; put all later schema changes in new migrations.                                                    |
| Unintended `verify_jwt = true` blocks public `inbound-intake`                | Public intake form breaks                   | Explicitly set `verify_jwt = false` under `[functions.inbound-intake]` in `config.toml` and test anonymously in Step 6.2 & 6.3.                          |
| `outbound.ts` errors become visible if Edge Functions aren't running locally | Dev workflow surprise                       | Document `pnpm exec supabase start` / `functions serve` (or remote deploy in Step 6.2 when Docker is not running) clearly in `architecture-overview.md`. |
| Resend API returns non-2xx                                                   | Previously silently marked `sent`/`replied` | Fixed intentionally by `_shared/email.ts` `res.ok` check; errors surface cleanly without losing inquiries.                                               |
