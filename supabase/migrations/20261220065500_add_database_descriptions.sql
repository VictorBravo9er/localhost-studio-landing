-- ==============================================================================
-- Migration: Add Database Object Descriptions (COMMENT ON)
-- Description:
--   Adds native PostgreSQL descriptions for all public schema types, functions,
--   tables, columns, indexes, constraints, and RLS policies so metadata is
--   visible in Supabase Studio, psql (\d+), and PostgREST OpenAPI specs.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. CUSTOM TYPES & HELPER FUNCTIONS
-- ------------------------------------------------------------------------------

COMMENT ON TYPE public.app_role IS
    'Application-level authorization roles assigned to Supabase Auth users. Currently restricted to admin_user.';

COMMENT ON FUNCTION public.is_admin() IS
    'SECURITY DEFINER helper returning true when the caller is service_role, carries app_metadata.role = ''admin_user'', or has an ''admin_user'' row in public.user_roles.';

-- ------------------------------------------------------------------------------
-- 2. TABLE: public.clients (Scene 1: Inbound Intake)
-- ------------------------------------------------------------------------------

COMMENT ON TABLE public.clients IS
    'Primary contact and business records for inbound prospects submitted via the portfolio intake flow (Scene 1).';

COMMENT ON COLUMN public.clients.id IS
    'Primary key (UUID, generated via gen_random_uuid()).';
COMMENT ON COLUMN public.clients.created_at IS
    'Timestamp when the client record was first created.';
COMMENT ON COLUMN public.clients.name IS
    'Full name of the prospect or primary contact.';
COMMENT ON COLUMN public.clients.email IS
    'Primary email address of the prospect.';
COMMENT ON COLUMN public.clients.phone IS
    'Optional phone number for the prospect.';
COMMENT ON COLUMN public.clients.company_name IS
    'Business or company name associated with the prospect.';
COMMENT ON COLUMN public.clients.website IS
    'Optional existing website URL provided by the prospect.';

-- ------------------------------------------------------------------------------
-- 3. TABLE: public.inbound_inquiries (Scene 1: Inbound Intake)
-- ------------------------------------------------------------------------------

COMMENT ON TABLE public.inbound_inquiries IS
    'Project requests submitted through the portfolio website, tracking triage, reply, approval, and delivery lifecycle (Scene 1).';

COMMENT ON COLUMN public.inbound_inquiries.id IS
    'Primary key (UUID, generated via gen_random_uuid()).';
COMMENT ON COLUMN public.inbound_inquiries.client_id IS
    'Foreign key referencing public.clients(id); cascades on client deletion.';
COMMENT ON COLUMN public.inbound_inquiries.created_at IS
    'Timestamp when the inquiry was submitted.';
COMMENT ON COLUMN public.inbound_inquiries.business_type IS
    'Industry or category of the prospect''s business (e.g., Restaurant, Retail, Medical, Professional Services).';
COMMENT ON COLUMN public.inbound_inquiries.project_type IS
    'Requested engagement type: new_app, upgrade_redesign, landing_optimization, or site_rescue.';
COMMENT ON COLUMN public.inbound_inquiries.budget_range IS
    'Selected budget tier reported by the prospect (e.g., Starter, Business, Store, Site Rescue, Custom).';
COMMENT ON COLUMN public.inbound_inquiries.target_timeline IS
    'Optional desired launch date or delivery timeline specified by the prospect.';
COMMENT ON COLUMN public.inbound_inquiries.scope_details IS
    'Free-text description of project goals, requirements, and context.';
COMMENT ON COLUMN public.inbound_inquiries.status IS
    'Inquiry lifecycle status: request (default), pending_review, reviewed, replied, in_progress, completed, or closed.';
COMMENT ON COLUMN public.inbound_inquiries.dev_notes IS
    'Internal developer notes used during triage and scoping.';
COMMENT ON COLUMN public.inbound_inquiries.reviewed_by IS
    'Display name or identifier of the developer who reviewed the inquiry.';
COMMENT ON COLUMN public.inbound_inquiries.replied_by IS
    'Display name or identifier of the developer who sent the reply.';
COMMENT ON COLUMN public.inbound_inquiries.approved_by IS
    'Display name or identifier of the developer who approved the inquiry/reply.';
COMMENT ON COLUMN public.inbound_inquiries.approved_at IS
    'Timestamp when the inquiry or drafted reply was approved.';
COMMENT ON COLUMN public.inbound_inquiries.replied_at IS
    'Timestamp when the reply email was sent to the prospect.';
COMMENT ON COLUMN public.inbound_inquiries.reply_email_subject IS
    'Subject line of the outbound reply email sent to the prospect.';
COMMENT ON COLUMN public.inbound_inquiries.reply_email_body IS
    'Body content of the outbound reply email sent to the prospect.';

-- ------------------------------------------------------------------------------
-- 4. TABLE: public.outbound_leads (Scene 2: Outbound Leads)
-- ------------------------------------------------------------------------------

COMMENT ON TABLE public.outbound_leads IS
    'Prospective businesses imported from manual research CSV spreadsheets for outbound outreach (Scene 2).';

COMMENT ON COLUMN public.outbound_leads.id IS
    'Primary key (UUID, generated via gen_random_uuid()).';
COMMENT ON COLUMN public.outbound_leads.created_at IS
    'Timestamp when the lead was imported.';
COMMENT ON COLUMN public.outbound_leads.company_name IS
    'Business or company name of the outbound lead.';
COMMENT ON COLUMN public.outbound_leads.owner_name IS
    'Optional name of the business owner or decision-maker.';
COMMENT ON COLUMN public.outbound_leads.contact_email IS
    'Optional outreach email address for the lead.';
COMMENT ON COLUMN public.outbound_leads.contact_phone IS
    'Optional contact phone number for the lead.';
COMMENT ON COLUMN public.outbound_leads.has_website IS
    'Whether the lead already has an active website (defaults to false).';
COMMENT ON COLUMN public.outbound_leads.current_website_url IS
    'Optional URL of the lead''s existing website when has_website is true.';
COMMENT ON COLUMN public.outbound_leads.business_type IS
    'Industry or category of the lead''s business.';
COMMENT ON COLUMN public.outbound_leads.location IS
    'Geographic location (city/region) of the lead.';
COMMENT ON COLUMN public.outbound_leads.notes_and_pain_points IS
    'Research notes and observed website/digital pain points used to tailor outreach pitches.';
COMMENT ON COLUMN public.outbound_leads.status IS
    'Lead outreach status: imported (default), pitch_generated, sent, responded, or bounced.';

-- ------------------------------------------------------------------------------
-- 5. TABLE: public.outbound_pitches (Scene 2: Outbound Leads)
-- ------------------------------------------------------------------------------

COMMENT ON TABLE public.outbound_pitches IS
    'AI-generated cold outreach email pitches tailored to individual outbound leads (Scene 2).';

COMMENT ON COLUMN public.outbound_pitches.id IS
    'Primary key (UUID, generated via gen_random_uuid()).';
COMMENT ON COLUMN public.outbound_pitches.lead_id IS
    'Foreign key referencing public.outbound_leads(id); cascades on lead deletion.';
COMMENT ON COLUMN public.outbound_pitches.created_at IS
    'Timestamp when the pitch draft was generated.';
COMMENT ON COLUMN public.outbound_pitches.llm_model IS
    'Identifier of the LLM used to generate the pitch (e.g., gemini-2.5-flash).';
COMMENT ON COLUMN public.outbound_pitches.pitch_angle IS
    'Outreach strategy angle: new_website_creation or modernization_and_upkeep.';
COMMENT ON COLUMN public.outbound_pitches.subject IS
    'Subject line of the generated pitch email.';
COMMENT ON COLUMN public.outbound_pitches.body IS
    'Body content of the generated pitch email.';
COMMENT ON COLUMN public.outbound_pitches.status IS
    'Pitch workflow status: draft (default), approved, sent, or rejected.';
COMMENT ON COLUMN public.outbound_pitches.approved_by IS
    'Display name or identifier of the developer who approved the pitch for sending.';
COMMENT ON COLUMN public.outbound_pitches.approved_at IS
    'Timestamp when the pitch was approved.';
COMMENT ON COLUMN public.outbound_pitches.dispatched_by IS
    'Display name or identifier of the developer who dispatched the pitch email.';
COMMENT ON COLUMN public.outbound_pitches.sent_at IS
    'Timestamp when the pitch email was successfully dispatched.';
COMMENT ON COLUMN public.outbound_pitches.error_message IS
    'Error details recorded if pitch generation or email dispatch failed.';

-- ------------------------------------------------------------------------------
-- 6. TABLE: public.automation_audit_logs
-- ------------------------------------------------------------------------------

COMMENT ON TABLE public.automation_audit_logs IS
    'Event audit trail capturing inbound notifications, CSV imports, pitch dispatches, and automation step outcomes.';

COMMENT ON COLUMN public.automation_audit_logs.id IS
    'Primary key (UUID, generated via gen_random_uuid()).';
COMMENT ON COLUMN public.automation_audit_logs.pipeline_scene IS
    'Originating automation pipeline: scene_1_inbound or scene_2_outbound.';
COMMENT ON COLUMN public.automation_audit_logs.reference_id IS
    'Optional UUID linking to the related inquiry, client, lead, or pitch record.';
COMMENT ON COLUMN public.automation_audit_logs.step IS
    'Name of the pipeline step or action that was executed.';
COMMENT ON COLUMN public.automation_audit_logs.status IS
    'Execution outcome for the step: success or failed.';
COMMENT ON COLUMN public.automation_audit_logs.response_payload IS
    'Optional JSONB payload containing provider responses, diagnostics, or event metadata.';
COMMENT ON COLUMN public.automation_audit_logs.created_at IS
    'Timestamp when the audit log entry was recorded.';

-- ------------------------------------------------------------------------------
-- 7. TABLE: public.user_roles
-- ------------------------------------------------------------------------------

COMMENT ON TABLE public.user_roles IS
    'Maps Supabase auth.users accounts to application roles (public.app_role) for authorization and RLS checks.';

COMMENT ON COLUMN public.user_roles.id IS
    'Primary key (UUID, generated via gen_random_uuid()).';
COMMENT ON COLUMN public.user_roles.user_id IS
    'Foreign key referencing auth.users(id); cascades on user deletion.';
COMMENT ON COLUMN public.user_roles.role IS
    'Assigned application role from public.app_role (defaults to admin_user).';
COMMENT ON COLUMN public.user_roles.created_at IS
    'Timestamp when the role assignment was created.';

-- ------------------------------------------------------------------------------
-- 8. TABLE: public.portfolio_items
-- ------------------------------------------------------------------------------

COMMENT ON TABLE public.portfolio_items IS
    'Published case studies and reserved founding client slots displayed on the public LocalHost Studio portfolio.';

COMMENT ON COLUMN public.portfolio_items.id IS
    'Primary key (UUID, generated via gen_random_uuid()).';
COMMENT ON COLUMN public.portfolio_items.inquiry_id IS
    'Optional foreign key referencing public.inbound_inquiries(id); set to NULL if the source inquiry is deleted.';
COMMENT ON COLUMN public.portfolio_items.slug IS
    'Unique URL-safe identifier for the portfolio entry.';
COMMENT ON COLUMN public.portfolio_items.title IS
    'Display title of the portfolio project or founding client slot.';
COMMENT ON COLUMN public.portfolio_items.category IS
    'Industry or service category label shown on the portfolio card.';
COMMENT ON COLUMN public.portfolio_items.location IS
    'Geographic location label displayed for the project or slot.';
COMMENT ON COLUMN public.portfolio_items.status IS
    'Portfolio entry status: live, founding-slot, or archived.';
COMMENT ON COLUMN public.portfolio_items.summary IS
    'Short summary describing the delivered project or reserved founding slot scope.';
COMMENT ON COLUMN public.portfolio_items.tags IS
    'Array of short display tags/badges associated with the portfolio entry.';
COMMENT ON COLUMN public.portfolio_items.live_url IS
    'Optional URL to the deployed live website (NULL for unbooked founding slots).';
COMMENT ON COLUMN public.portfolio_items.sort_order IS
    'Ascending display order weight used when listing portfolio entries.';
COMMENT ON COLUMN public.portfolio_items.is_published IS
    'Controls public visibility; anon and authenticated users can only read rows where is_published = true.';
COMMENT ON COLUMN public.portfolio_items.created_at IS
    'Timestamp when the portfolio item was created.';
COMMENT ON COLUMN public.portfolio_items.updated_at IS
    'Timestamp when the portfolio item was last updated.';

-- ------------------------------------------------------------------------------
-- 9. INDEXES
-- ------------------------------------------------------------------------------

COMMENT ON INDEX public.idx_inbound_inquiries_client IS
    'Speeds up lookups of inbound inquiries by client_id.';
COMMENT ON INDEX public.idx_inbound_inquiries_status IS
    'Speeds up filtering and triage queues by inbound inquiry status.';
COMMENT ON INDEX public.idx_outbound_leads_status IS
    'Speeds up filtering outbound leads by outreach status.';
COMMENT ON INDEX public.idx_outbound_pitches_lead IS
    'Speeds up lookups of generated pitches by lead_id.';
COMMENT ON INDEX public.idx_automation_audit_ref IS
    'Speeds up retrieving audit log trails for a given reference_id.';
COMMENT ON INDEX public.idx_user_roles_user_id IS
    'Speeds up role lookups by auth user_id (used by public.is_admin()).';
COMMENT ON INDEX public.idx_user_roles_role IS
    'Speeds up listing users assigned to a specific app_role.';
COMMENT ON INDEX public.idx_portfolio_items_published_order IS
    'Optimizes public portfolio queries filtered by is_published and ordered by sort_order, created_at.';

-- ------------------------------------------------------------------------------
-- 10. CONSTRAINTS
-- ------------------------------------------------------------------------------

COMMENT ON CONSTRAINT inbound_inquiries_project_type_check ON public.inbound_inquiries IS
    'Restricts project_type to new_app, upgrade_redesign, landing_optimization, or site_rescue.';
COMMENT ON CONSTRAINT inbound_inquiries_status_check ON public.inbound_inquiries IS
    'Restricts status to request, pending_review, reviewed, replied, in_progress, completed, or closed.';
COMMENT ON CONSTRAINT outbound_leads_status_check ON public.outbound_leads IS
    'Restricts status to imported, pitch_generated, sent, responded, or bounced.';
COMMENT ON CONSTRAINT outbound_pitches_pitch_angle_check ON public.outbound_pitches IS
    'Restricts pitch_angle to new_website_creation or modernization_and_upkeep.';
COMMENT ON CONSTRAINT outbound_pitches_status_check ON public.outbound_pitches IS
    'Restricts status to draft, approved, sent, or rejected.';
COMMENT ON CONSTRAINT automation_audit_logs_pipeline_scene_check ON public.automation_audit_logs IS
    'Restricts pipeline_scene to scene_1_inbound or scene_2_outbound.';
COMMENT ON CONSTRAINT automation_audit_logs_status_check ON public.automation_audit_logs IS
    'Restricts status to success or failed.';
COMMENT ON CONSTRAINT unique_user_role ON public.user_roles IS
    'Prevents duplicate assignments of the same app_role to the same auth user.';
COMMENT ON CONSTRAINT portfolio_items_status_check ON public.portfolio_items IS
    'Restricts status to live, founding-slot, or archived.';

-- ------------------------------------------------------------------------------
-- 11. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------

COMMENT ON POLICY "Admins can view and manage user roles" ON public.user_roles IS
    'Grants full CRUD access on user_roles to authenticated users passing public.is_admin().';
COMMENT ON POLICY "Admin full access on clients" ON public.clients IS
    'Grants full CRUD access on clients to authenticated admin_user accounts.';
COMMENT ON POLICY "Admin full access on inbound_inquiries" ON public.inbound_inquiries IS
    'Grants full CRUD access on inbound_inquiries to authenticated admin_user accounts.';
COMMENT ON POLICY "Admin full access on outbound_leads" ON public.outbound_leads IS
    'Grants full CRUD access on outbound_leads to authenticated admin_user accounts.';
COMMENT ON POLICY "Admin full access on outbound_pitches" ON public.outbound_pitches IS
    'Grants full CRUD access on outbound_pitches to authenticated admin_user accounts.';
COMMENT ON POLICY "Admin full access on automation_audit_logs" ON public.automation_audit_logs IS
    'Grants full CRUD access on automation_audit_logs to authenticated admin_user accounts.';
COMMENT ON POLICY "Allow public read of published portfolio items" ON public.portfolio_items IS
    'Allows anon and authenticated visitors to read portfolio items where is_published = true.';
COMMENT ON POLICY "Admin full access on portfolio_items" ON public.portfolio_items IS
    'Grants full CRUD access on all portfolio_items (including unpublished and archived rows) to authenticated admin_user accounts.';
