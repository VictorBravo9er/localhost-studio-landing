# Database Schema & Data Models Specification

This document details the PostgreSQL schema implemented in Supabase for **LocalHost Studio**.
The authoritative schema is defined in [`supabase/migrations/`](../../supabase/migrations/), starting with the squashed baseline migration [`20261228000001_baseline_schema.sql`](../../supabase/migrations/20261228000001_baseline_schema.sql) (see [ADR-0005](../adr/0005-simplify-supabase-stack.md)).
Concise PostgreSQL `COMMENT ON` descriptions are maintained on enums, tables, and non-obvious columns or functions inside the migration that introduces or modifies them.

## 1. Relational Entity Relationship Diagram

```mermaid
erDiagram
    clients ||--o{ inbound_inquiries : submits
    inbound_inquiries ||--o| portfolio_items : promotes_to
    outbound_leads ||--o{ outbound_pitches : generates
    automation_audit_logs {
        uuid id PK
        audit_reference_table reference_table
        uuid reference_id
        text step
        audit_status status
        jsonb response_payload
        timestamptz created_at
    }
    clients {
        uuid id PK
        timestamptz created_at
        text name
        text email
        text phone
        text company_name
        text website
    }
    inbound_inquiries {
        uuid id PK
        uuid client_id FK
        timestamptz created_at
        text business_type
        project_type project_type
        text budget_range
        text target_timeline
        text scope_details
        inquiry_status status
        text dev_notes
        text reviewed_by
        text replied_by
        text approved_by
        timestamptz approved_at
        timestamptz replied_at
        text reply_email_subject
        text reply_email_body
    }
    outbound_leads {
        uuid id PK
        timestamptz created_at
        text company_name
        text owner_name
        text contact_email
        text contact_phone
        boolean has_website
        text current_website_url
        text business_type
        text location
        text notes_and_pain_points
        outbound_lead_status status
    }
    outbound_pitches {
        uuid id PK
        uuid lead_id FK
        timestamptz created_at
        text llm_model
        pitch_angle pitch_angle
        text subject
        text body
        outbound_pitch_status status
        text approved_by
        timestamptz approved_at
        text dispatched_by
        timestamptz sent_at
        text error_message
    }
    portfolio_items {
        uuid id PK
        uuid inquiry_id FK
        text slug
        text title
        text category
        text location
        portfolio_status status
        text summary
        text[] tags
        text live_url
        integer sort_order
        boolean is_published
        timestamptz created_at
        timestamptz updated_at
    }
```

## 2. PostgreSQL Enum Types

All constrained state and classification columns use explicit `public` PostgreSQL `ENUM` types (strongly typed in `Database["public"]["Enums"]` inside [`src/lib/supabase/database.types.ts`](../../src/lib/supabase/database.types.ts)):

| Enum Type                      | Values                                                                                            |
| :----------------------------- | :------------------------------------------------------------------------------------------------ |
| `public.inquiry_status`        | `'request'`, `'replied'`, `'in_progress'`, `'completed'`, `'closed'`                              |
| `public.project_type`          | `'new_app'`, `'upgrade_redesign'`, `'landing_optimization'`, `'site_rescue'`, `'other'`           |
| `public.outbound_lead_status`  | `'imported'`, `'pitch_generated'`, `'sent'`, `'responded'`, `'bounced'`                           |
| `public.outbound_pitch_status` | `'draft'`, `'approved'`, `'sent'`, `'rejected'`                                                   |
| `public.pitch_angle`           | `'new_website_creation'`, `'modernization_and_upkeep'`                                            |
| `public.portfolio_status`      | `'live'`, `'founding-slot'`, `'archived'`                                                         |
| `public.audit_reference_table` | `'clients'`, `'inbound_inquiries'`, `'outbound_leads'`, `'outbound_pitches'`, `'portfolio_items'` |
| `public.audit_status`          | `'success'`, `'failed'`                                                                           |

`inbound_inquiries.budget_range` intentionally remains `TEXT` because pricing tiers evolve frequently.

## 3. Table Schemas

### `clients`

Primary contact and business details for inbound prospects.

- `id`: UUID (Primary Key, default `gen_random_uuid()`)
- `created_at`: TIMESTAMPTZ NOT NULL DEFAULT `now()`
- `name`: TEXT NOT NULL
- `email`: TEXT NOT NULL
- `phone`: TEXT
- `company_name`: TEXT NOT NULL
- `website`: TEXT

### `inbound_inquiries`

Project requests submitted via the `inbound-intake` Edge Function.

- `id`: UUID (Primary Key)
- `client_id`: UUID NOT NULL (Foreign Key → `clients.id`, `ON DELETE CASCADE`)
- `created_at`: TIMESTAMPTZ NOT NULL DEFAULT `now()`
- `business_type`: TEXT NOT NULL (e.g., Hospitality / Local Dining, Clinics & Diagnostics, Retail)
- `project_type`: `public.project_type` NOT NULL (`new_app`, `upgrade_redesign`, `landing_optimization`, `site_rescue`, `other`)
- `budget_range`: TEXT NOT NULL (e.g., `₹2,999 (Site Rescue)`, `₹10k–₹15k (Starter)`, `₹21k–₹30k (Business)`, `₹42k–₹60k (Store)`, `₹1,00,000+ (Custom)`)
- `target_timeline`: TEXT
- `scope_details`: TEXT NOT NULL
- `status`: `public.inquiry_status` NOT NULL DEFAULT `'request'` (`request`, `replied`, `in_progress`, `completed`, `closed`)
- `dev_notes`: TEXT
- `reviewed_by`: TEXT
- `replied_by`: TEXT
- `approved_by`: TEXT
- `approved_at`: TIMESTAMPTZ
- `replied_at`: TIMESTAMPTZ
- `reply_email_subject`: TEXT
- `reply_email_body`: TEXT

### `outbound_leads`

Leads imported from manual research CSV spreadsheets.

- `id`: UUID (Primary Key)
- `created_at`: TIMESTAMPTZ NOT NULL DEFAULT `now()`
- `company_name`: TEXT NOT NULL
- `owner_name`: TEXT
- `contact_email`: TEXT
- `contact_phone`: TEXT
- `has_website`: BOOLEAN NOT NULL DEFAULT `false`
- `current_website_url`: TEXT
- `business_type`: TEXT NOT NULL
- `location`: TEXT NOT NULL
- `notes_and_pain_points`: TEXT
- `status`: `public.outbound_lead_status` NOT NULL DEFAULT `'imported'` (`imported`, `pitch_generated`, `sent`, `responded`, `bounced`)

### `outbound_pitches`

AI-generated cold pitch emails tailored specifically to each outbound lead.

- `id`: UUID (Primary Key)
- `lead_id`: UUID NOT NULL (Foreign Key → `outbound_leads.id`, `ON DELETE CASCADE`)
- `created_at`: TIMESTAMPTZ NOT NULL DEFAULT `now()`
- `llm_model`: TEXT (e.g., `gemini-2.5-flash`, `deterministic-engine`)
- `pitch_angle`: `public.pitch_angle` NOT NULL (`new_website_creation`, `modernization_and_upkeep`)
- `subject`: TEXT NOT NULL
- `body`: TEXT NOT NULL
- `status`: `public.outbound_pitch_status` NOT NULL DEFAULT `'draft'` (`draft`, `approved`, `sent`, `rejected`)
- `approved_by`: TEXT
- `approved_at`: TIMESTAMPTZ
- `dispatched_by`: TEXT
- `sent_at`: TIMESTAMPTZ
- `error_message`: TEXT

### `portfolio_items`

Database-backed portfolio entries and founding client slots displayed on the public homepage.

- `id`: UUID (Primary Key, default `gen_random_uuid()`)
- `inquiry_id`: UUID (Nullable Foreign Key → `inbound_inquiries.id`, `ON DELETE SET NULL`)
- `slug`: TEXT NOT NULL UNIQUE
- `title`: TEXT NOT NULL
- `category`: TEXT NOT NULL
- `location`: TEXT NOT NULL
- `status`: `public.portfolio_status` NOT NULL DEFAULT `'founding-slot'` (`live`, `founding-slot`, `archived`)
- `summary`: TEXT NOT NULL
- `tags`: TEXT[] NOT NULL DEFAULT `'{}'`
- `live_url`: TEXT
- `sort_order`: INTEGER NOT NULL DEFAULT `0`
- `is_published`: BOOLEAN NOT NULL DEFAULT `false`
- `created_at`: TIMESTAMPTZ NOT NULL DEFAULT `now()`
- `updated_at`: TIMESTAMPTZ NOT NULL DEFAULT `now()`

### `automation_audit_logs`

Audit trails for all inbound notifications, CSV imports, pitch generation, and email dispatch actions.

- `id`: UUID (Primary Key)
- `reference_table`: `public.audit_reference_table` NOT NULL (`clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, `portfolio_items`)
- `reference_id`: UUID (Nullable for batch operations such as `csv_ingestion`, which records `reference_table = 'outbound_leads'` with `reference_id = NULL`)
- `step`: TEXT NOT NULL
- `status`: `public.audit_status` NOT NULL (`success`, `failed`)
- `response_payload`: JSONB
- `created_at`: TIMESTAMPTZ NOT NULL DEFAULT `now()`

## 4. Row Level Security (RLS) & Access Control

- **Single Source of Truth**: Admin authorization relies exclusively on JWT claims inside `public.is_admin()` (`SECURITY INVOKER`), which returns `true` when `auth.jwt() ->> 'role' = 'service_role'` or `auth.jwt() -> 'app_metadata' ->> 'role' = 'admin_user'`.
- **Two-User Auth**: Strictly 2 seeded developer accounts (`rupam.krishna999@gmail.com`, `vikramjitborah@gmail.com`) with `auth.users.role = 'authenticated'` and `app_metadata.role = 'admin_user'`; public signups are disabled (`enable_signup = false`). Both developers share identical read/write visibility.
- **RLS Policies & Grants**: All `"Admin full access on ..."` policies evaluate `(SELECT public.is_admin())` for per-statement InitPlan caching, backed by explicit `GRANT SELECT, INSERT, UPDATE, DELETE ... TO authenticated` privileges on all 6 tables ([`20261229052000_grant_authenticated_table_privileges.sql`](../../supabase/migrations/20261229052000_grant_authenticated_table_privileges.sql)). No native PostgreSQL `admin_user` (`BYPASSRLS`) role or `public.user_roles` table is used.
- **Public Ingestion & Portfolio**: `anon` has **zero** direct access to `clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, and `automation_audit_logs`. Public intake routes exclusively through the `inbound-intake` Edge Function (`service_role`). `anon` can only `SELECT` published rows (`is_published = true`) from `portfolio_items`; `"Allow public read of published portfolio items"` is scoped strictly `TO anon` so `authenticated` queries evaluate only `"Admin full access on portfolio_items"`.
