-- Enable standard UUID and crypto extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Roles required by PostgREST & Supabase stack
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'anon') THEN
    CREATE ROLE anon NOLOGIN NOINHERIT;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'authenticated') THEN
    CREATE ROLE authenticated NOLOGIN NOINHERIT;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'service_role') THEN
    CREATE ROLE service_role NOLOGIN NOINHERIT;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'authenticator') THEN
    CREATE ROLE authenticator NOINHERIT LOGIN PASSWORD 'postgres';
  ELSE
    ALTER ROLE authenticator WITH LOGIN PASSWORD 'postgres';
  END IF;
END $$;

GRANT anon TO authenticator;
GRANT authenticated TO authenticator;
GRANT service_role TO authenticator;

-- Create schema tables
CREATE TABLE IF NOT EXISTS public.clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    company_name TEXT NOT NULL,
    website TEXT
);

CREATE TABLE IF NOT EXISTS public.inbound_inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    business_type TEXT NOT NULL,
    project_type TEXT NOT NULL CHECK (project_type IN ('new_app', 'upgrade_redesign', 'landing_optimization')),
    budget_range TEXT NOT NULL,
    target_timeline TEXT,
    scope_details TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'reviewed', 'replied', 'closed')),
    dev_notes TEXT,
    replied_at TIMESTAMPTZ,
    reply_email_subject TEXT,
    reply_email_body TEXT
);

CREATE TABLE IF NOT EXISTS public.outbound_leads (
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
    status TEXT NOT NULL DEFAULT 'imported' CHECK (status IN ('imported', 'pitch_generated', 'sent', 'responded', 'bounced'))
);

CREATE TABLE IF NOT EXISTS public.outbound_pitches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID NOT NULL REFERENCES public.outbound_leads(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    llm_model TEXT NOT NULL,
    pitch_angle TEXT NOT NULL CHECK (pitch_angle IN ('new_website_creation', 'modernization_and_upkeep')),
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'sent', 'rejected')),
    sent_at TIMESTAMPTZ,
    error_message TEXT
);

CREATE TABLE IF NOT EXISTS public.automation_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pipeline_scene TEXT NOT NULL CHECK (pipeline_scene IN ('scene_1_inbound', 'scene_2_outbound')),
    reference_id UUID,
    step TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('success', 'failed')),
    response_payload JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inbound_inquiries_client ON public.inbound_inquiries(client_id);
CREATE INDEX IF NOT EXISTS idx_inbound_inquiries_status ON public.inbound_inquiries(status);
CREATE INDEX IF NOT EXISTS idx_outbound_leads_status ON public.outbound_leads(status);
CREATE INDEX IF NOT EXISTS idx_outbound_pitches_lead ON public.outbound_pitches(lead_id);
CREATE INDEX IF NOT EXISTS idx_automation_audit_ref ON public.automation_audit_logs(reference_id);

-- Permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated, service_role;
