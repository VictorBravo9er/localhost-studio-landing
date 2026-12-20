# PLAN-007: Hardened Intake Ingestion, Dev Approval Attribution & Two-User Admin Auth

> **Related ADR:** [ADR-0003](../adr/0003-admin-auth-and-secure-intake-pipeline.md)

**Status:** 🟣 COMPLETED  
**Owner(s):** RickSnap, VictorBravo9er  
**Created:** 2026-12-11  
**Last Updated:** 2026-12-11  
**Depends On:** [PLAN-005](./2026-12-08_database-backed-portfolio.md), [PLAN-006](./2026-12-08_admin-portal-portfolio-lifecycle.md)

---

## Objective

Re-evaluate and harden the three core operational loops:

1. **Public Intake Ingestion**: Edge-function-only submission with honeypot protection and zero `anon` RLS exposure on `clients`, `inbound_inquiries`, and `automation_audit_logs`.
2. **Developer Approvals & Lifecycle**: JWT-verified admin Edge Functions, dev attribution (`RickSnap` / `VictorBravo9er`) on approvals/replies/dispatches, and full inquiry-to-portfolio lifecycle (`request` → `in_progress` → `completed` → `portfolio_items`).
3. **Two-User Admin Authentication**: Supabase Auth email/password gate on `/admin` restricted to the two co-founder accounts with public signups disabled and shared data visibility.

---

## Checklist

### Phase 1: Database Migration & Auth Config

- [x] Create Supabase migration hardening RLS (drop `anon` policies on `clients`, `inbound_inquiries`, `automation_audit_logs`).
- [x] Seed the two developer accounts (`ricksnap@localhoststudio.app`, `victorbravo9er@localhoststudio.app`) with `admin_user` role and `public.user_roles` entries; remove/replace generic single-admin seed.
- [x] Add dev attribution columns (`reviewed_by`, `replied_by`, `approved_by`, `approved_at`) to `inbound_inquiries` and (`approved_by`, `approved_at`, `dispatched_by`) to `outbound_pitches`.
- [x] Disable public signups (`enable_signup = false`) in [`supabase/config.toml`](../../supabase/config.toml).

### Phase 2: Edge Functions Security & Branding

- [x] Update [`inbound-intake`](../../supabase/functions/inbound-intake/index.ts) with honeypot check, client upsert/update, LocalHost Studio branding, and INR defaults.
- [x] Enforce `admin_user` JWT verification in [`send-dev-reply`](../../supabase/functions/send-dev-reply/index.ts), [`generate-pitch`](../../supabase/functions/generate-pitch/index.ts), and [`dispatch-pitch`](../../supabase/functions/dispatch-pitch/index.ts), and record dev attribution.

### Phase 3: Frontend Auth Gate, Intake & Admin Portal

- [x] Remove direct DB fallback from [`src/lib/services/inbound.ts`](../../src/lib/services/inbound.ts) and add honeypot field to [`src/components/InboundIntakeForm.tsx`](../../src/components/InboundIntakeForm.tsx).
- [x] Add inquiry lifecycle, dev attribution, and portfolio CRUD actions in [`src/lib/services/inbound.ts`](../../src/lib/services/inbound.ts), [`src/lib/services/outbound.ts`](../../src/lib/services/outbound.ts), and [`src/lib/services/portfolio.ts`](../../src/lib/services/portfolio.ts).
- [x] Update [`src/pages/AdminPage.tsx`](../../src/pages/AdminPage.tsx) with Supabase Auth login gate, dev identity badge, inquiry lifecycle + Promote to Portfolio workflow, pitch approval/dispatch controls, and Portfolio management tab.

### Phase 4: Documentation Sync & Verification

- [x] Update [`docs/systems/architecture-overview.md`](../systems/architecture-overview.md), [`docs/systems/database-schema.md`](../systems/database-schema.md), [`docs/systems/autonomous-pipelines.md`](../systems/autonomous-pipelines.md), and [`supabase/migrations/README.md`](../../supabase/migrations/README.md).
- [x] Run `pnpm run test` and `pnpm run build` (and verify local migration/types if local Supabase is active).
