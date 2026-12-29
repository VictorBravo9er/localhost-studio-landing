# Autonomous Intake & Outreach Pipeline Specification

This document details the mechanics and integration patterns of the two core **LocalHost Studio** pipelines.

Public brand signatures use **RickSnap & VictorBravo9er**, while authenticated internal operators and email delivery routes use **Rupam Krishna Bharali** (`rupam.krishna999@gmail.com`) and **Vikramjit Borah** (`vikramjitborah@gmail.com`).

---

## 1. Scene 1: Inbound Intake & Developer Review Loop

```mermaid
sequenceDiagram
    autonumber
    actor Client as Local Business Client
    participant Web as Vite/React Inbound Form
    participant Edge as Edge Functions (inbound-intake / send-dev-reply)
    participant DB as Supabase DB
    participant Mail as Resend API (_shared/email.ts)
    actor Devs as Rupam Krishna Bharali & Vikramjit Borah

    Client->>Web: Submits project scope & contact info
    Web->>Edge: Validates Zod schema & invokes inbound-intake (verify_jwt = false)
    Edge->>DB: Upserts client, inserts inbound_inquiry (status: request) & logs audit
    Edge->>Mail: Sends HTML-escaped alert email (logs failed audit if Resend fails)
    Mail-->>Devs: Developer alert received in inbox
    Devs->>Web: Signs into /admin & inspects requirements
    Devs->>Edge: Invokes send-dev-reply (verify_jwt = true)
    Edge->>Mail: Sends HTML-escaped reply via sendResendEmail (checks res.ok)
    Edge->>DB: Only on success: sets status = replied, attribution & audit log
    Mail-->>Client: Tailored proposal / consultation reply delivered
```

### Inbound Data Validation

Form input is strictly typed and validated using Zod ([`src/lib/validations/schemas.ts`](../../src/lib/validations/schemas.ts)) and enforced server-side inside [`inbound-intake`](../../supabase/functions/inbound-intake/index.ts):

- `name`: string, min 2 chars
- `email`: valid email
- `phone`: optional phone
- `company_name`: string, min 2 chars
- `website`: optional URL
- `business_type`: selected business category
- `project_type`: `new_app` | `upgrade_redesign` | `landing_optimization` | `site_rescue` | `other`
- `budget_range`: free-text INR tier (`₹2,999 (Site Rescue)`, `₹10k–₹15k (Starter)`, `₹21k–₹30k (Business)`, `₹42k–₹60k (Store)`, `₹1,00,000+ (Custom)`)
- `target_timeline`: string
- `scope_details`: text explanation of needs (min 15 chars)

### Shared Email Transport & Error Handling

All outbound emails route through [`supabase/functions/_shared/email.ts`](../../supabase/functions/_shared/email.ts):

- Escapes interpolated user/draft content via `escapeHtml()`.
- Checks `res.ok` on Resend API responses; non-2xx responses throw an explicit error so `send-dev-reply` and `dispatch-pitch` return HTTP `502` and log a `failed` row in `automation_audit_logs` **without** mutating inquiry or pitch status.
- In `inbound-intake`, an email failure logs a `failed` audit entry without rolling back the persisted `clients` and `inbound_inquiries` rows so leads are never lost to email outages.
- When `RESEND_API_KEY` is unset (local dev), delivery is gracefully simulated with a structured `resend_email_simulated` log and `simulated-<timestamp>` ID.

---

## 2. Scene 2: Outbound CSV Ingestion & Agentic LLM Pitch Engine

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer / Operator
    participant Web as Admin UI (outbound.ts)
    participant DB as Supabase DB
    participant Edge as Edge Functions (generate-pitch / dispatch-pitch)
    participant LLM as Gemini 2.5 Flash API
    participant Mail as Resend API (_shared/email.ts)

    Dev->>Web: Uploads structured CSV
    Web->>DB: Validates with PapaParse/Zod, inserts outbound_leads & logs csv_ingestion (reference_table: outbound_leads, reference_id: null)
    Dev->>Edge: Invokes generate-pitch (verify_jwt = true)
    Edge->>LLM: Checks has_website & pain points (server-side deterministic fallback if key unset)
    Edge->>DB: Inserts outbound_pitches (status: draft), updates lead & logs pitch_generated
    Dev->>Web: Reviews / edits pitch draft
    Dev->>Edge: Invokes dispatch-pitch (verify_jwt = true)
    Edge->>Mail: Sends HTML-escaped email via sendResendEmail (checks res.ok)
    Edge->>DB: Only on success: marks pitch & lead as sent, records attribution & audit log
```

### Server-Authoritative Authority & Audit Logging

- **No Client-Side Fallbacks**: [`src/lib/services/outbound.ts`](../../src/lib/services/outbound.ts) delegates pitch generation and email dispatch strictly to the Edge Functions (`generate-pitch` and `dispatch-pitch`). On failure, the service surfaces `{ success: false, error }` explicitly rather than writing draft pitches or `'sent'` statuses directly from the browser. Nested `outbound_pitches` are sorted newest-first (`created_at DESC`), drafts can be edited inline via `updatePitchDraftAction()` before approval/dispatch, dispatch is blocked when `contact_email` is missing (with an explicit confirmation step), rejected pitches can be regenerated, and lead outcomes (`responded`, `bounced`) can be updated via `updateLeadStatusAction()`.
- **Audit Inspection UI**: [`src/lib/services/audit.ts`](../../src/lib/services/audit.ts) and [`AdminAuditTab.tsx`](../../src/components/admin/AdminAuditTab.tsx) expose paginated read-only views of `automation_audit_logs` filterable by `reference_table` and `status`, with expandable JSON `response_payload` inspection and a quick failures filter.
- **Audit Targeting (`reference_table`)**: Every `automation_audit_logs` entry identifies the target table via `reference_table` (`public.audit_reference_table`):
  - `inbound-intake` (`intake_submission`): `reference_table = 'inbound_inquiries'`, `reference_id = inquiryId`
  - `send-dev-reply` (`dev_reply_dispatched`): `reference_table = 'inbound_inquiries'`, `reference_id = inquiry_id`
  - CSV import (`csv_ingestion`): `reference_table = 'outbound_leads'`, `reference_id = NULL`
  - `generate-pitch` (`pitch_generated`): `reference_table = 'outbound_pitches'`, `reference_id = insertedPitch.id` (records `llm_model` and `dev.devName`)
  - `dispatch-pitch` (`outbound_pitch_dispatched`): `reference_table = 'outbound_pitches'`, `reference_id = pitch.id`

### Pitch Generation Strategy

- **Case 1: No Website (`has_website == false`)**:
  - Focus: Missed local customer revenue, lack of credibility, Google Maps / mobile discovery gap.
  - Offer: Custom fast-loading website, custom domain setup, local SEO & WhatsApp inquiry flow.
- **Case 2: Existing Website (`has_website == true`)**:
  - Focus: Observed friction from notes (e.g., slow load times, outdated design, poor mobile experience, broken links).
  - Offer: Performance overhaul, modern tech stack migration (Vite/React), ongoing monthly upkeep and maintenance plan.
