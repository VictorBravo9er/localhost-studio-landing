# Database Schema & Data Models Specification

This document details the PostgreSQL schema implemented in Supabase for **LocalHost Studio**.
The authoritative migration files are tracked under [`supabase/migrations/`](../../supabase/migrations/), starting with the initial migration [`20261017000001_initial_schema.sql`](../../supabase/migrations/20261017000001_initial_schema.sql).
Native PostgreSQL `COMMENT ON` descriptions for all `public` types, functions, tables, columns, indexes, constraints, and RLS policies are maintained in [`20261220065500_add_database_descriptions.sql`](../../supabase/migrations/20261220065500_add_database_descriptions.sql).

## 1. Relational Entity Relationship Diagram

```mermaid
erDiagram
    clients ||--o{ inbound_inquiries : submits
    inbound_inquiries ||--o| portfolio_items : promotes_to
    outbound_leads ||--o{ outbound_pitches : generates
    automation_audit_logs {
        uuid id PK
        text pipeline_scene
        uuid reference_id
        text step
        text status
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
        text project_type
        text budget_range
        text target_timeline
        text scope_details
        text status
        text dev_notes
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
        text status
    }
    outbound_pitches {
        uuid id PK
        uuid lead_id FK
        timestamptz created_at
        text llm_model
        text pitch_angle
        text subject
        text body
        text status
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
        text status
        text summary
        text[] tags
        text live_url
        integer sort_order
        boolean is_published
        timestamptz created_at
        timestamptz updated_at
    }
```

## 2. Table Schemas & Enumerations

### `clients`

Primary contact and business details for inbound prospects.

- `id`: UUID (Primary Key, default `gen_random_uuid()`)
- `created_at`: TIMESTAMPTZ default `now()`
- `name`: TEXT NOT NULL
- `email`: TEXT NOT NULL
- `phone`: TEXT
- `company_name`: TEXT NOT NULL
- `website`: TEXT

### `inbound_inquiries`

Project requests submitted via the portfolio website.

- `id`: UUID (Primary Key)
- `client_id`: UUID (Foreign Key $\rightarrow$ `clients.id`)
- `created_at`: TIMESTAMPTZ
- `business_type`: TEXT (e.g., Restaurant, Retail, Medical, Professional Services)
- `project_type`: TEXT (`new_app`, `upgrade_redesign`, `landing_optimization`, `site_rescue`)
- `budget_range`: TEXT (e.g., `₹2,999 (Site Rescue)`, `₹10k–₹15k (Starter)`, `₹21k–₹30k (Business)`, `₹42k–₹60k (Store)`, `₹1,00,000+ (Custom)`)
- `target_timeline`: TEXT
- `scope_details`: TEXT
- `status`: TEXT (`request`, `pending_review`, `reviewed`, `replied`, `in_progress`, `completed`, `closed`)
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
- `created_at`: TIMESTAMPTZ
- `company_name`: TEXT NOT NULL
- `owner_name`: TEXT
- `contact_email`: TEXT
- `contact_phone`: TEXT
- `has_website`: BOOLEAN NOT NULL DEFAULT false
- `current_website_url`: TEXT
- `business_type`: TEXT NOT NULL
- `location`: TEXT NOT NULL
- `notes_and_pain_points`: TEXT
- `status`: TEXT (`imported`, `pitch_generated`, `sent`, `responded`, `bounced`)

### `outbound_pitches`

AI-generated cold pitch emails tailored specifically to each outbound lead.

- `id`: UUID (Primary Key)
- `lead_id`: UUID (Foreign Key $\rightarrow$ `outbound_leads.id`)
- `created_at`: TIMESTAMPTZ
- `llm_model`: TEXT (e.g. `gemini-2.5-flash`, `gemini-1.5-pro`)
- `pitch_angle`: TEXT (`new_website_creation` or `modernization_and_upkeep`)
- `subject`: TEXT NOT NULL
- `body`: TEXT NOT NULL
- `status`: TEXT (`draft`, `approved`, `sent`, `rejected`)
- `approved_by`: TEXT
- `approved_at`: TIMESTAMPTZ
- `dispatched_by`: TEXT
- `sent_at`: TIMESTAMPTZ
- `error_message`: TEXT

### `automation_audit_logs`

Audit trails for all inbound notifications, CSV imports, and dispatch actions.

- `id`: UUID (Primary Key)
- `pipeline_scene`: TEXT (`scene_1_inbound`, `scene_2_outbound`)
- `reference_id`: UUID
- `step`: TEXT
- `status`: TEXT (`success`, `failed`)
- `response_payload`: JSONB
- `created_at`: TIMESTAMPTZ

## 3. Row Level Security (RLS) & Access Control

- **Single Source of Truth**: Admin authorization relies exclusively on JWT claims inside `public.is_admin()` (`SECURITY INVOKER`), which returns `true` when `auth.jwt() ->> 'role' = 'service_role'` or `auth.jwt() -> 'app_metadata' ->> 'role' = 'admin_user'`.
- **Two-User Auth**: Strictly 2 seeded developer accounts (`ricksnap@localhoststudio.app`, `victorbravo9er@localhoststudio.app`) with `auth.users.role = 'authenticated'` and `app_metadata.role = 'admin_user'`; public signups are disabled (`enable_signup = false`). Both developers share identical read/write visibility.
- **RLS Policies**: All `"Admin full access on ..."` policies evaluate `(SELECT public.is_admin())` for per-statement InitPlan caching. No native PostgreSQL `admin_user` (`BYPASSRLS`) role or `public.user_roles` table is used.
- **Public Ingestion & Portfolio**: `anon` has **zero** direct access to `clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, and `automation_audit_logs`. Public intake routes exclusively through the `inbound-intake` Edge Function (`service_role`). `anon` can only `SELECT` published rows (`is_published = true`) from `portfolio_items`; `"Allow public read of published portfolio items"` is scoped strictly `TO anon` so `authenticated` queries evaluate only `"Admin full access on portfolio_items"`.
