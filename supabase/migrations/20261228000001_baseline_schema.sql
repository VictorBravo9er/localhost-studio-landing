-- ==============================================================================
-- LocalHost Studio — Baseline Schema Migration
-- Description: Squashed baseline replacing the 10 historical migrations
--   (20261017000001 through 20261221153900) per ADR-0005.
--   Contains only net final DDL, enums, indexes, RLS policies, and concise
--   metadata comments. Environment seeds live strictly in supabase/seed.sql.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. EXTENSIONS
-- ------------------------------------------------------------------------------

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ------------------------------------------------------------------------------
-- 2. ENUM TYPES
-- ------------------------------------------------------------------------------

CREATE TYPE public.inquiry_status AS ENUM (
    'request',
    'replied',
    'in_progress',
    'completed',
    'closed'
);

COMMENT ON TYPE public.inquiry_status IS
    'Active lifecycle statuses for inbound project inquiries (replaces unused pending_review and reviewed states).';

CREATE TYPE public.project_type AS ENUM (
    'new_app',
    'upgrade_redesign',
    'landing_optimization',
    'site_rescue',
    'other'
);

COMMENT ON TYPE public.project_type IS
    'Engagement classification selected by prospective clients on the inbound intake form.';

CREATE TYPE public.outbound_lead_status AS ENUM (
    'imported',
    'pitch_generated',
    'sent',
    'responded',
    'bounced'
);

COMMENT ON TYPE public.outbound_lead_status IS
    'Outreach progression state for manually researched outbound leads.';

CREATE TYPE public.outbound_pitch_status AS ENUM (
    'draft',
    'approved',
    'sent',
    'rejected'
);

COMMENT ON TYPE public.outbound_pitch_status IS
    'Review and dispatch lifecycle state for generated outbound email pitches.';

CREATE TYPE public.pitch_angle AS ENUM (
    'new_website_creation',
    'modernization_and_upkeep'
);

COMMENT ON TYPE public.pitch_angle IS
    'Outreach strategy angle derived from whether an outbound lead already has a website.';

CREATE TYPE public.portfolio_status AS ENUM (
    'live',
    'founding-slot',
    'archived'
);

COMMENT ON TYPE public.portfolio_status IS
    'Display status for portfolio entries shown on the public site.';

CREATE TYPE public.audit_reference_table AS ENUM (
    'clients',
    'inbound_inquiries',
    'outbound_leads',
    'outbound_pitches',
    'portfolio_items'
);

COMMENT ON TYPE public.audit_reference_table IS
    'Target public table identified by automation_audit_logs.reference_id (batch operations may leave reference_id NULL).';

CREATE TYPE public.audit_status AS ENUM (
    'success',
    'failed'
);

COMMENT ON TYPE public.audit_status IS
    'Execution outcome recorded for an automation or pipeline audit event.';

-- ------------------------------------------------------------------------------
-- 3. TABLES
-- ------------------------------------------------------------------------------

CREATE TABLE public.clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    company_name TEXT NOT NULL,
    website TEXT
);

COMMENT ON TABLE public.clients IS
    'Primary contact and business records for inbound prospects (Scene 1).';

CREATE TABLE public.inbound_inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    business_type TEXT NOT NULL,
    project_type public.project_type NOT NULL,
    budget_range TEXT NOT NULL,
    target_timeline TEXT,
    scope_details TEXT NOT NULL,
    status public.inquiry_status NOT NULL DEFAULT 'request'::public.inquiry_status,
    dev_notes TEXT,
    reviewed_by TEXT,
    replied_by TEXT,
    approved_by TEXT,
    approved_at TIMESTAMPTZ,
    replied_at TIMESTAMPTZ,
    reply_email_subject TEXT,
    reply_email_body TEXT
);

COMMENT ON TABLE public.inbound_inquiries IS
    'Project requests submitted through the inbound-intake Edge Function, tracking triage, reply, approval, and delivery.';
COMMENT ON COLUMN public.inbound_inquiries.budget_range IS
    'Free-text pricing tier reported by the prospect (kept as TEXT because pricing tiers evolve frequently).';
COMMENT ON COLUMN public.inbound_inquiries.reviewed_by IS
    'Display name or identifier of the developer who reviewed the inquiry.';
COMMENT ON COLUMN public.inbound_inquiries.replied_by IS
    'Display name or identifier of the developer who sent the reply email.';
COMMENT ON COLUMN public.inbound_inquiries.approved_by IS
    'Display name or identifier of the developer who approved the inquiry or reply.';

CREATE TABLE public.outbound_leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    company_name TEXT NOT NULL,
    owner_name TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    has_website BOOLEAN NOT NULL DEFAULT false,
    current_website_url TEXT,
    business_type TEXT NOT NULL,
    location TEXT NOT NULL,
    notes_and_pain_points TEXT,
    status public.outbound_lead_status NOT NULL DEFAULT 'imported'::public.outbound_lead_status
);

COMMENT ON TABLE public.outbound_leads IS
    'Prospective businesses imported from research CSV spreadsheets for outbound outreach (Scene 2).';

CREATE TABLE public.outbound_pitches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID NOT NULL REFERENCES public.outbound_leads(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    llm_model TEXT NOT NULL,
    pitch_angle public.pitch_angle NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    status public.outbound_pitch_status NOT NULL DEFAULT 'draft'::public.outbound_pitch_status,
    approved_by TEXT,
    approved_at TIMESTAMPTZ,
    dispatched_by TEXT,
    sent_at TIMESTAMPTZ,
    error_message TEXT
);

COMMENT ON TABLE public.outbound_pitches IS
    'Generated cold outreach email pitches tailored to individual outbound leads (Scene 2).';
COMMENT ON COLUMN public.outbound_pitches.llm_model IS
    'Model identifier used to generate the pitch (e.g., gemini-2.5-flash or deterministic-engine).';
COMMENT ON COLUMN public.outbound_pitches.approved_by IS
    'Display name or identifier of the developer who approved the pitch for sending.';
COMMENT ON COLUMN public.outbound_pitches.dispatched_by IS
    'Display name or identifier of the developer who dispatched the pitch email.';

CREATE TABLE public.portfolio_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inquiry_id UUID REFERENCES public.inbound_inquiries(id) ON DELETE SET NULL,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    location TEXT NOT NULL,
    status public.portfolio_status NOT NULL,
    summary TEXT NOT NULL,
    tags TEXT[] NOT NULL DEFAULT '{}'::text[],
    live_url TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.portfolio_items IS
    'Published case studies and reserved founding client slots displayed on the public portfolio.';
COMMENT ON COLUMN public.portfolio_items.inquiry_id IS
    'Optional link to the originating inbound inquiry; set to NULL if that inquiry is deleted.';
COMMENT ON COLUMN public.portfolio_items.is_published IS
    'Controls public visibility; anon visitors can only SELECT rows where is_published = true.';

CREATE TABLE public.automation_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_table public.audit_reference_table NOT NULL,
    reference_id UUID,
    step TEXT NOT NULL,
    status public.audit_status NOT NULL,
    response_payload JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.automation_audit_logs IS
    'Event audit trail capturing intake submissions, replies, CSV imports, pitch generation, and dispatch outcomes.';
COMMENT ON COLUMN public.automation_audit_logs.reference_table IS
    'Table targeted by reference_id; batch events (e.g., csv_ingestion) store reference_id = NULL.';

-- ------------------------------------------------------------------------------
-- 4. INDEXES
-- ------------------------------------------------------------------------------

CREATE INDEX idx_inbound_inquiries_client
    ON public.inbound_inquiries (client_id);

CREATE INDEX idx_inbound_inquiries_status
    ON public.inbound_inquiries (status);

CREATE INDEX idx_outbound_leads_status
    ON public.outbound_leads (status);

CREATE INDEX idx_outbound_pitches_lead
    ON public.outbound_pitches (lead_id);

CREATE INDEX idx_automation_audit_ref
    ON public.automation_audit_logs (reference_table, reference_id);

CREATE INDEX idx_portfolio_items_published_order
    ON public.portfolio_items (is_published, sort_order ASC, created_at ASC);

-- ------------------------------------------------------------------------------
-- 5. AUTHORIZATION HELPER
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, auth, pg_temp
AS $$
    SELECT (
        auth.jwt() ->> 'role' = 'service_role'
        OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin_user'
    );
$$;

COMMENT ON FUNCTION public.is_admin() IS
    'SECURITY INVOKER helper returning true when the caller is service_role or carries app_metadata.role = ''admin_user'' in their JWT.';

-- ------------------------------------------------------------------------------
-- 6. PRIVILEGES & ROW LEVEL SECURITY (RLS)
-- ------------------------------------------------------------------------------

REVOKE ALL ON TABLE
    public.clients,
    public.inbound_inquiries,
    public.outbound_leads,
    public.outbound_pitches,
    public.automation_audit_logs
FROM anon;

REVOKE ALL ON TABLE public.portfolio_items FROM anon;
GRANT SELECT ON TABLE public.portfolio_items TO anon;

ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inbound_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outbound_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outbound_pitches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin full access on clients"
    ON public.clients
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Admin full access on inbound_inquiries"
    ON public.inbound_inquiries
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Admin full access on outbound_leads"
    ON public.outbound_leads
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Admin full access on outbound_pitches"
    ON public.outbound_pitches
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Admin full access on automation_audit_logs"
    ON public.automation_audit_logs
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Admin full access on portfolio_items"
    ON public.portfolio_items
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Allow public read of published portfolio items"
    ON public.portfolio_items
    FOR SELECT
    TO anon
    USING (is_published = true);
