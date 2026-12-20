# ADR-0003: Two-User Admin Authentication, Edge-Only Intake & Dev Approval Attribution

**Status:** 🟢 Accepted  
**Date:** 2026-12-11  
**Deciders:** RickSnap, VictorBravo9er

---

## Context

An audit of the inbound intake pipeline, developer approval workflows, and `/admin` portal identified three architectural gaps:

1. **Public Data Exposure via Direct-Insert Fallback**: `submitInboundIntakeAction()` fell back to direct browser-side Supabase inserts when the `inbound-intake` Edge Function failed. Supporting that fallback required permissive `anon` `SELECT` and `INSERT` RLS policies on `clients`, `inbound_inquiries`, and `automation_audit_logs`, exposing client contact records to anonymous queries and leaving intake without server-side honeypot or validation enforcement.
2. **Unauthenticated Admin Portal & Edge Functions**: `/admin` (`AdminPage.tsx`) had no authentication gate, and admin Edge Functions (`send-dev-reply`, `generate-pitch`, `dispatch-pitch`) accepted requests using the service role internally without verifying the caller's JWT or `admin_user` role.
3. **Single Generic Admin & Missing Dev Attribution**: Database seeding created only one generic `admin@localhoststudio.app` account, and neither `inbound_inquiries` nor `outbound_pitches` recorded which co-founder (`RickSnap` or `VictorBravo9er`) approved, replied, or dispatched an action. Additionally, `inbound_inquiries` lacked the full lifecycle (`request` → `in_progress` → `completed` → `portfolio_items`) needed to promote completed projects.

---

## Decision

1. **Two-User-Only Supabase Auth (`/admin` Gate)**:
   - Restrict admin access to exactly two seeded developer accounts (`ricksnap@localhoststudio.app` and `victorbravo9er@localhoststudio.app`) with `admin_user` privileges (`public.user_roles` + `app_metadata.role = 'admin_user'`).
   - Disable public signups (`enable_signup = false` in `supabase/config.toml` and in hosted Supabase Auth settings).
   - Gate `/admin` behind a Supabase Auth email/password sign-in view; both developers share identical read/write visibility across all admin data.
2. **Edge-Function-Only Public Intake & Hardened RLS**:
   - Route all public intake submissions exclusively through the `inbound-intake` Edge Function with Zod/server-side validation and a silent honeypot anti-spam check, removing the client-side direct-DB fallback.
   - Revoke all `anon` `SELECT` and `INSERT` RLS policies on `clients`, `inbound_inquiries`, and `automation_audit_logs` so all PII tables are strictly private to `admin_user` and `service_role`.
3. **JWT-Verified Admin Edge Functions & Dev Attribution**:
   - Require a valid `Authorization: Bearer <jwt>` belonging to an `admin_user` on `send-dev-reply`, `generate-pitch`, and `dispatch-pitch`.
   - Record developer attribution (`reviewed_by`, `replied_by`, `approved_by`, `dispatched_by`, and timestamps) on `inbound_inquiries` and `outbound_pitches`, and support the full inquiry-to-portfolio lifecycle (`request` → `in_progress` → `completed` → `portfolio_items`).

---

## Consequences

- **Positive**: Eliminates anonymous read/write exposure on `clients` and `inbound_inquiries`; prevents unauthorized invocation of Resend/Gemini Edge Functions; establishes clear auditability between RickSnap and VictorBravo9er while keeping shared workspace visibility; unifies inquiry-to-portfolio promotion.
- **Trade-offs**: Public intake depends on the `inbound-intake` Edge Function being running/deployed (no silent client-side DB fallback). Local development requires Edge Functions to be served (`supabase functions serve` or `supabase start`) when testing form submission end-to-end.
