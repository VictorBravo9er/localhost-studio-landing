-- ==============================================================================
-- LocalHost Studio Schema Migration (Supabase / PostgreSQL)
-- Description: Core tables for Scene 1 (Inbound Intake) and Scene 2 (Outbound Leads)
-- ==============================================================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. SCENE 1: INBOUND INTAKE & DEVELOPER REVIEW
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    company_name TEXT NOT NULL,
    website TEXT
);

CREATE TABLE IF NOT EXISTS inbound_inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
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

-- ------------------------------------------------------------------------------
-- 2. SCENE 2: OUTBOUND LEADS & AGENTIC PITCHES
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS outbound_leads (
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

CREATE TABLE IF NOT EXISTS outbound_pitches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID NOT NULL REFERENCES outbound_leads(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    llm_model TEXT NOT NULL,
    pitch_angle TEXT NOT NULL CHECK (pitch_angle IN ('new_website_creation', 'modernization_and_upkeep')),
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'sent', 'rejected')),
    sent_at TIMESTAMPTZ,
    error_message TEXT
);

-- ------------------------------------------------------------------------------
-- 3. AUTOMATION & EVENT AUDIT LOGS
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS automation_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pipeline_scene TEXT NOT NULL CHECK (pipeline_scene IN ('scene_1_inbound', 'scene_2_outbound')),
    reference_id UUID,
    step TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('success', 'failed')),
    response_payload JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for performance & query lookups
CREATE INDEX IF NOT EXISTS idx_inbound_inquiries_client ON inbound_inquiries(client_id);
CREATE INDEX IF NOT EXISTS idx_inbound_inquiries_status ON inbound_inquiries(status);
CREATE INDEX IF NOT EXISTS idx_outbound_leads_status ON outbound_leads(status);
CREATE INDEX IF NOT EXISTS idx_outbound_pitches_lead ON outbound_pitches(lead_id);
CREATE INDEX IF NOT EXISTS idx_automation_audit_ref ON automation_audit_logs(reference_id);
