# PLAN-012: Admin Portal Overhaul — Backend Alignment, Pitch Editing & Audit Logs

> **Status:** 🟡 DRAFT  
> **Owner(s):** RickSnap, VictorBravo9er  
> **Created:** 2026-12-29  
> **Last Updated:** 2026-12-29  
> **Related ADRs:** [ADR-0004](../adr/0004-remove-user-roles-table-in-favor-of-app-metadata.md), [ADR-0005](../adr/0005-simplify-supabase-stack.md)  
> **Branch:** `revamp/admin-page`

---

## 1. Objective

Bring the `/admin` Control Room into full alignment with the completed backend/database overhaul (`PLAN-009` + `PLAN-010`), eliminate bugs and silent failures, decompose the monolithic [`AdminPage.tsx`](../../src/pages/AdminPage.tsx), and surface the schema capabilities that currently exist in PostgreSQL but have no UI.

### Scope Boundary (PLAN-011 Isolation)

To avoid merge conflicts with the concurrent landing-page work (**PLAN-011**), this plan **strictly avoids modifying**:

- `src/pages/HomePage.tsx`
- `src/pages/PrivacyPage.tsx`, `src/pages/TermsPage.tsx`, `src/pages/demos/*`
- `src/components/InboundIntakeForm.tsx`
- `src/config/site.ts`
- `src/App.tsx`, `src/index.css`

Existing shared components (such as `ThemeToggle`) may be **imported**, not modified.

> **Completed Prerequisite (2026-12-29):** The sample `/demos/*` suite (`src/pages/demos/*`, `src/components/DemoBanner.tsx`), `/demos/*` routes in `src/App.tsx`, and the `{/* Sample Demo Suite */}` block in `src/pages/HomePage.tsx` have been removed so portfolio cards link directly to each client's external `live_url`. **PLAN-012** itself does not touch `PLAN-011` files.

---

## 2. Current Gaps & Findings

| Area                 | Gap / Issue                                                                                                                                                                                                                         | Impact                                                                         |
| :------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------- |
| **Auth Claims**      | [`AdminPage.tsx`](../../src/pages/AdminPage.tsx) and [`AdminLoginGate.tsx`](../../src/components/AdminLoginGate.tsx) still gate on hardcoded `ALLOWED_ADMIN_EMAILS` instead of `session.user.app_metadata?.role === "admin_user"`.  | Duplicated auth truth; drifts from `public.is_admin()` and `adminAuth.ts`.     |
| **Monolith & Types** | `AdminPage.tsx` is 1,154 lines and re-declares manual `InquiryRecord` / `OutboundLeadRecord` interfaces instead of using generated `Database["public"]` types from [`database.types.ts`](../../src/lib/supabase/database.types.ts). | Hard to maintain; type drift against DB enums.                                 |
| **Silent Errors**    | `fetchInquiries()`, `fetchLeads()`, and `fetchPortfolio()` ignore `res.error` instead of rendering an error state.                                                                                                                  | Failed queries look like empty queues.                                         |
| **Inbound UX**       | `dev_notes`, `reply_email_subject`, `reply_email_body`, `replied_at`, and `approved_at` exist in `inbound_inquiries` but have no UI; `'closed'` status cannot be set; no search or status filters.                                  | Devs cannot review sent proposals, record notes, or close stale requests.      |
| **Outbound Bugs**    | `lead.pitches[0]` is used without sorting nested `outbound_pitches` by `created_at DESC`; CSV `invalidCount` is never shown; missing `contact_email` still allows clicking "Dispatch via Resend".                                   | Wrong draft shown after regeneration; silent CSV skips; avoidable 400 errors.  |
| **Outbound UX**      | `outbound_pitches.error_message` is never displayed; drafts cannot be edited before approval/dispatch; cannot regenerate rejected pitches; no lead status actions for `responded` / `bounced`; no `.csv` file picker.               | Failures hidden; pipeline doc promises draft editing that UI lacks.            |
| **Audit Logs**       | `automation_audit_logs` (with `reference_table` and `status` enums from PLAN-010) has zero UI visibility.                                                                                                                           | Devs must open Supabase Studio to debug failed emails or inspect audit trails. |
| **Theme & Polish**   | Hardcoded light badge colors (`bg-green-100`, `bg-amber-100`, `bg-red-50/70`) lack dark-mode contrast; no overview KPI strip; no `ThemeToggle` in admin header; no confirmation on irreversible email dispatch.                     | Poor dark-mode readability and accidental sends.                               |

---

## 3. Proposed Architecture & Changes

### Phase 1: Auth Alignment, Shared Types & Service Hardening

- [ ] Replace `ALLOWED_ADMIN_EMAILS` session gating in [`AdminLoginGate.tsx`](../../src/components/AdminLoginGate.tsx) and [`AdminPage.tsx`](../../src/pages/AdminPage.tsx) with JWT `app_metadata?.role === "admin_user"` checks (matching `public.is_admin()`).
- [ ] Export canonical row/enum types from [`inbound.ts`](../../src/lib/services/inbound.ts), [`outbound.ts`](../../src/lib/services/outbound.ts), and [`portfolio.ts`](../../src/lib/services/portfolio.ts) backed by `Database["public"]` in [`database.types.ts`](../../src/lib/supabase/database.types.ts).
- [ ] Fix nested pitch ordering in `getOutboundLeadsAction()` (sort `outbound_pitches` by `created_at DESC`).
- [ ] Add `updatePitchDraftAction()` (edit `subject`/`body` before send) and `updateLeadStatusAction()` (`responded`, `bounced`) in [`outbound.ts`](../../src/lib/services/outbound.ts).
- [ ] Add [`src/lib/services/audit.ts`](../../src/lib/services/audit.ts) to query `automation_audit_logs` with optional `reference_table` and `status` filters and pagination.
- [ ] Surface explicit error banners when any list fetch fails (no silent empty states).

### Phase 2: Modular Admin Components

Decompose `AdminPage.tsx` into focused tab modules under `src/components/admin/`:

- [ ] `AdminHeader.tsx` — signed-in dev badge, `ThemeToggle` reuse, refresh, and sign-out.
- [ ] `AdminStatsBar.tsx` — compact KPI strip (open inquiries, awaiting reply, pending pitch drafts, failed audit events, published portfolio items).
- [ ] `AdminInboundTab.tsx`:
  - Status filter pills (`all`, `request`, `replied`, `in_progress`, `completed`, `closed`) and text search.
  - Inline/expandable `dev_notes` editor with save feedback.
  - Read-only view of sent proposal (`reply_email_subject`, `reply_email_body`, `replied_at`, `approved_at`).
  - Add `Close` action for `'closed'` status.
  - Preserve existing reply composer and "Promote to Portfolio" modal (validate `http://`/`https://` `live_url` and warn if publishing as `live` without one).
- [ ] `AdminOutboundTab.tsx`:
  - Add `.csv` file upload alongside textarea paste; surface `insertedCount` and `invalidCount` details.
  - Status filter (`all`, `imported`, `pitch_generated`, `sent`, `responded`, `bounced`) and search.
  - Display `latestPitch.error_message` clearly on failed dispatch.
  - Inline edit mode for draft `subject` and `body` before approving/dispatching.
  - Disable dispatch when `contact_email` is missing (with clear tooltip/label).
  - Allow regenerating a pitch when prior draft is `rejected`.
  - Lead outcome controls (`Mark Responded`, `Mark Bounced`).
  - Confirm step before dispatching an email via Resend.
- [ ] `AdminPortfolioTab.tsx` (move or keep in place) — show linked `inquiry_id` badge when promoted from an inquiry, quick sort-order adjustment, validate `http://`/`https://` `live_url` (warn when `status === "live"` and `is_published === true` without a `live_url`), and dark-mode-safe status badges.
- [ ] `AdminAuditTab.tsx` — filterable table of `automation_audit_logs` (`reference_table`, `status`, `step`, `created_at`) with expandable JSON `response_payload` viewer and quick failure filter.

### Phase 3: Verification & Doc Sync

- [ ] Add/update unit tests for new service helpers (e.g., pitch sorting, CSV invalid-row reporting, audit filter builders).
- [ ] Run `pnpm run check`, `pnpm run lint`, `pnpm run test`, and `pnpm run build`.
- [ ] Verify dark and light mode contrast across all admin tabs, modals, and status badges.
- [ ] Sync [`docs/systems/architecture-overview.md`](../systems/architecture-overview.md) and [`docs/systems/autonomous-pipelines.md`](../systems/autonomous-pipelines.md) once implemented.

---

## 4. Non-Goals / Out of Scope

- No database schema migrations or Edge Function behavior changes are required for Phase 1–2 (all columns and enums already exist after PLAN-010).
- No changes to public landing page (`PLAN-011`) or public intake form.
