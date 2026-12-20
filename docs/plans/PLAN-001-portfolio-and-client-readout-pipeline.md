# Project Specification & Architecture Blueprint: R&V Studio Portfolio & Outreach Engine

A modern, high-performance agency portfolio website and client outreach engine for **R&V Studio** (RickSnap & VictorBravo9er), specializing in full-stack web engineering, UI/UX redesigns, and scalable web application modernizations for local businesses.

The platform consists of two primary operational workflows:

1. **Scene 1 (Inbound Intake & Human-in-the-Loop Review)**: Client submits website form $\rightarrow$ persists to DB $\rightarrow$ notifies developers (RickSnap & VictorBravo9er) $\rightarrow$ developers review submission $\rightarrow$ developers reply with a tailored proposal/readout email back to client.
2. **Scene 2 (Outbound Cold Outreach & Agentic LLM Pitch Engine)**: Structured manual CSV data ingestion containing client metadata (business type, website status, location, contact, owners, etc.) $\rightarrow$ persists to DB $\rightarrow$ Agentic LLM pipeline composes custom tailored pitch emails/messages proposing website creation, modernization, or ongoing upkeep $\rightarrow$ Human approval or auto-dispatch mechanism.

---

## 1. Project Overview & Team Roles

### 1.1 Team Composition & Roles

- **RickSnap**: Full-Stack Developer (Frontend + Backend)
  - Focus: Interactive client experiences, UI design systems, frontend state/performance, API consumption, edge/serverless endpoints.
- **VictorBravo9er**: Primary Backend Engineer
  - Focus: Data modeling, relational schemas (PostgreSQL / Supabase), pipeline integrations, SDK event dispatching, LLM agent integration, uptime/reliability, infrastructure.

### 1.2 Brand Identity & Design System

- **Brand Name**: **R&V Studio**
- **Domain Candidates**: `rvstudio.site` / `rvstudio.net`
- **Value Proposition One-Liner**:
  > _"We build, modernize, and maintain high-performing websites and software for local businesses."_
- **Visual Aesthetic**: Organic, architectural warm stone & taupe aesthetic with full complimentary dark mode.
- **Color Palette Specification**:
  - **Light Mode (Warm Parchment / Stone)**:
    - Canvas / Background: `#F2E7CB` (Parchment)
    - Surface / Card Background: `#C9C0A9` (Stone)
    - Borders & Dividers: `#9C9583` (Warm Grey)
    - Secondary Text & Accents: `#787265` (Warm Slate)
    - Primary Text & Headings: `#4F4B42` (Deep Espresso Charcoal)
  - **Dark Mode (Complimentary Obsidian Taupe)**:
    - Canvas / Background: `#1A1917` (Deep Obsidian Taupe)
    - Surface / Card Background: `#282622` (Warm Graphite Stone)
    - Card Borders / Dividers: `#4F4B42` (Espresso Line)
    - Secondary Text: `#9C9583` / `#C9C0A9` (Warm Taupe)
    - Primary Text & Headings: `#F2E7CB` (Luminous Warm Cream)
- **Contact & Email Config**: Managed dynamically via environment variables (`.env.local`).

### 1.3 Target Market & Value Proposition

- **Audience**: Local businesses (restaurants, boutiques, medical practices, logistics/trade services, regional franchises) needing modern digital infrastructure or lacking an effective web presence.
- **Core Offerings**:
  1. **New Web App Development**: End-to-end custom systems (ordering platforms, booking engines, client dashboards).
  2. **Modernization & Upgrades**: Migrating legacy monoliths/WordPress setups to fast, secure, scalable stacks.
  3. **High-Converting Landing Experiences & Upkeep**: Blazing-fast page loads, local SEO, mobile-first design, maintenance and hosting upkeep plans.

---

## 2. Core Automation Pipelines

```mermaid
flowchart TD
    subgraph S1["Scene 1: Inbound Client Intake & Dev Review"]
        C1[Client / Prospect] -->|1. Fills Intake Form| WebForm[Portfolio Intake Form]
        WebForm -->|2. Validates Zod Schema| ServerAction[Next.js Server Action]
        ServerAction -->|3. Store Client & Spec| DB1[(Supabase DB)]
        ServerAction -->|4. Internal Alert Email| DevNotify[Resend SDK Alert to Devs]
        DevNotify --> DevReview[Devs Review in Portal / Email]
        DevReview -->|5. Dev Composes & Approves Reply| DevReply[Resend SDK: Reply Email to Client]
        DevReply --> C1
    end

    subgraph S2["Scene 2: Outbound Outreach & Agentic LLM Pitch Engine"]
        CSVFile[Structured Client Metadata CSV] -->|1. Ingestion CLI / Admin Upload| CSVIngest[CSV Ingestion Parser]
        CSVIngest -->|2. Upsert Leads & Metadata| DB2[(Supabase DB: outreach_leads)]
        DB2 -->|3. Fetch Leads for Campaign| LLMAgent[Agentic LLM Outreach Engine\ne.g., Gemini 1.5 / Claude / OpenAI]
        LLMAgent -->|4. Analyze Metadata & Compose Pitch| PitchDraft[Draft Pitch Message / Email\nSpecific to: Website status, Business type, Location]
        PitchDraft -->|5. Store Generated Pitch| DB2
        PitchDraft -->|6. Review Queue / Auto-Dispatch| ResendOutbound[Resend SDK / Email / SMS Client]
        ResendOutbound --> TargetProspect[Target Local Business Owner]
    end
```

---

## 3. Detailed Workflow Specifications

### 3.1 Scene 1: Inbound Client Intake & Dev Review Workflow

1. **Intake Submission**: Client completes intake form on the portfolio website specifying requirements, timeline, and company info.
2. **Data Storage**: Inbound payload is validated via Zod and saved to Supabase (`clients`, `inbound_inquiries`).
3. **Developer Notification**: System triggers a notification via Resend SDK to RickSnap and VictorBravo9er with:
   - Client contact details & company name
   - Project requirements & budget range
   - Direct link to admin review / approval view or pre-populated response interface.
4. **Developer Review**: RickSnap or VictorBravo9er inspects inquiry details and technical feasibility.
5. **Client Response**: Developer triggers or sends a customized response email directly back to the client via Resend, confirming receipt and providing technical recommendations / scheduling next steps.

### 3.2 Scene 2: Outbound CSV Ingestion & Agentic LLM Pitch Engine

1. **Manual Data Collection & CSV Input**: Leads are manually collected and structured into a standard CSV format with fields:
   - `company_name`: Business name
   - `owner_name`: Owner / decision-maker name(s)
   - `contact_email` / `contact_phone`: Direct reach-out info
   - `has_website`: Boolean (`true` / `false`)
   - `current_website_url`: Existing website URL (if any)
   - `business_type`: e.g., Dental Clinic, Italian Restaurant, HVAC Contractor, Boutique
   - `location`: City, State, or neighborhood
   - `notes_and_pain_points`: Observed pain points (e.g., non-mobile friendly, missing online booking, no Google Maps link, out-of-date menu)
2. **Ingestion & DB Persistence**: An admin ingestion script/endpoint parses the CSV, validates records, and upserts them into `outbound_leads` table in Supabase.
3. **Agentic LLM Pitch Generation**:
   - The LLM receives structured prompt context per lead:
     - **Case A: No Website** $\rightarrow$ Pitch professional website creation, custom domain, local SEO, mobile customer conversion.
     - **Case B: Has Existing Website** $\rightarrow$ Pitch modernization, speed upgrade, mobile responsiveness, or ongoing upkeep/maintenance.
     - **Customization Context**: Tailors tone and angle based on `business_type`, `location`, `owner_name`, and observed pain points.
   - LLM generates a personalized email subject and body pitch.
4. **Outreach Queue & Dispatch**:
   - Generated pitches are stored in `outreach_pitches` with status `draft`.
   - Devs can review/edit drafts in batch, or approve for delivery via Resend SDK.

---

## 4. Database Schema Blueprint (Supabase / PostgreSQL)

```sql
-- ==========================================
-- SCENE 1: INBOUND INTAKE & DEV REVIEW
-- ==========================================

CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT now(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    company_name TEXT NOT NULL,
    website TEXT
);

CREATE TABLE inbound_inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now(),
    business_type TEXT NOT NULL,
    project_type TEXT NOT NULL, -- 'new_app', 'upgrade_redesign', 'landing_optimization'
    budget_range TEXT NOT NULL,
    target_timeline TEXT,
    scope_details TEXT NOT NULL,
    status TEXT DEFAULT 'pending_review', -- 'pending_review', 'reviewed', 'replied', 'closed'
    dev_notes TEXT,
    replied_at TIMESTAMPTZ,
    reply_email_subject TEXT,
    reply_email_body TEXT
);

-- ==========================================
-- SCENE 2: OUTBOUND LEADS & AGENTIC PITCHES
-- ==========================================

CREATE TABLE outbound_leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT now(),
    company_name TEXT NOT NULL,
    owner_name TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    has_website BOOLEAN NOT NULL DEFAULT false,
    current_website_url TEXT,
    business_type TEXT NOT NULL,
    location TEXT NOT NULL,
    notes_and_pain_points TEXT,
    status TEXT DEFAULT 'imported' -- 'imported', 'pitch_generated', 'sent', 'responded', 'bounced'
);

CREATE TABLE outbound_pitches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID REFERENCES outbound_leads(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now(),
    llm_model TEXT NOT NULL, -- e.g., 'gemini-1.5-pro', 'gpt-4o'
    pitch_angle TEXT NOT NULL, -- 'new_website_creation' vs 'modernization_and_upkeep'
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    status TEXT DEFAULT 'draft', -- 'draft', 'approved', 'sent', 'rejected'
    sent_at TIMESTAMPTZ,
    error_message TEXT
);

-- ==========================================
-- AUDIT & EVENT LOGS
-- ==========================================

CREATE TABLE automation_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pipeline_scene TEXT NOT NULL, -- 'scene_1_inbound' or 'scene_2_outbound'
    reference_id UUID, -- inquiry_id or lead_id
    step TEXT NOT NULL,
    status TEXT NOT NULL, -- 'success', 'failed'
    response_payload JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);
```

---

## 5. Technology Stack & Tools

| Component                  | Technology                                   | Role                                                                                                          |
| :------------------------- | :------------------------------------------- | :------------------------------------------------------------------------------------------------------------ |
| **Web Framework**          | Vite (React 19, React Router v7, TypeScript) | Portfolio SPA, client intake form, admin/review UI, and direct Supabase queries.                              |
| **Serverless Edge Layer**  | Supabase Edge Functions (Deno)               | Backend operations with secret keys (`inbound-intake`, `send-dev-reply`, `generate-pitch`, `dispatch-pitch`). |
| **Styling**                | Tailwind CSS v4 (`@tailwindcss/vite`)        | Warm stone & obsidian taupe design tokens, responsive UI styling.                                             |
| **Database**               | Supabase (PostgreSQL)                        | Persistence for inbound inquiries, outbound CSV leads, audit logs, and pitch drafts via Envoy gateway.        |
| **Email Delivery**         | Resend API (`resend`)                        | Developer alerts, inbound review replies to clients, outbound cold pitch emails via Edge Functions.           |
| **Outbound CSV Ingestion** | PapaParse + Zod                              | Client-side parsing and validation of structured manual lead CSVs into Supabase.                              |
| **Agentic LLM Service**    | Google Gemini 2.5 Flash API                  | Context-aware pitch generation executed via Supabase Edge Function with deterministic fallback.               |

---

## 6. Implementation Roadmap

```mermaid
flowchart LR
    Phase1[Phase 1:\nDB Schemas & Inbound Intake] --> Phase2[Phase 2:\nDev Review & Reply Pipeline]
    Phase2 --> Phase3[Phase 3:\nCSV Ingestion & Outbound DB]
    Phase3 --> Phase4[Phase 4:\nAgentic LLM Pitch Engine]
    Phase4 --> Phase5[Phase 5:\nE2E Testing & Launch]
```

### Phase 1: Database Setup & Scene 1 Intake (VictorBravo9er & RickSnap)

- Set up Supabase tables (`clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, `automation_audit_logs`).
- Build responsive multi-step intake form on the portfolio website using React Hook Form + Zod.
- Implement server action to insert client inquiry and trigger developer notification via Resend SDK.

### Phase 2: Scene 1 Dev Review & Reply Mechanism

- Set up notification template for devs with summary and inquiry metadata.
- Implement developer review and email reply action (can be an authenticated `/admin/inquiries` page or a quick-reply endpoint with token verification) sending direct response to the client.

### Phase 3: Scene 2 CSV Ingestion Pipeline

- Define standard CSV schema (`company_name`, `owner_name`, `contact_email`, `contact_phone`, `has_website`, `current_website_url`, `business_type`, `location`, `notes_and_pain_points`).
- Build CSV importer script / admin upload endpoint to parse and validate CSV rows into `outbound_leads`.

### Phase 4: Scene 2 Agentic LLM Pitch Generator

- Implement prompt engineering logic tailored to conditions:
  - If `has_website == false`: Pitch custom, fast website creation to capture local customers.
  - If `has_website == true`: Pitch redesign, speed optimization, mobile responsiveness, and ongoing maintenance/upkeep.
- Connect LLM SDK to generate drafts into `outbound_pitches`.
- Provide dev approval and dispatch mechanism using Resend SDK.

### Phase 5: Verification & Launch

- Test Scene 1: Submit sample inbound client form $\rightarrow$ check Supabase $\rightarrow$ check dev alert $\rightarrow$ reply $\rightarrow$ verify client receives email.
- Test Scene 2: Load sample CSV $\rightarrow$ run LLM agent $\rightarrow$ inspect generated pitches $\rightarrow$ verify conditional accuracy $\rightarrow$ test dispatch.

---

## 7. Milestones & Execution Checklist

- [x] **Phase 1: Architecture & Data Layer (VictorBravo9er)**
  - [x] Project scaffolding (Vite 6, React 19, React Router v7, TypeScript, Tailwind CSS v4)
  - [x] PostgreSQL / Supabase migration (`clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, `automation_audit_logs`)
  - [x] Shared Zod intake and booking schemas
- [x] **Phase 2: Frontend & UI/UX (RickSnap)**
  - [x] Hero, services showcase, case study grid, team bio
  - [x] Multi-step interactive client intake form with warm stone & obsidian taupe design tokens
  - [x] Admin Dev Control Room & Dev proposal email dispatch UI
- [x] **Phase 3: SDK Automation & Serverless Edge Services (Joint)**
  - [x] Supabase storage & database client configuration with Vite client envs
  - [x] Resend integration via Supabase Edge Functions (`inbound-intake`, `send-dev-reply`)
  - [x] Scene 2 CSV Ingestion & Agentic LLM Pitch Engine via Edge Functions (`generate-pitch`, `dispatch-pitch`)
- [x] **Phase 4: Optimization, SEO & Launch**
  - [x] Configured project for Vercel deployment ([`vercel.json`](../../vercel.json) SPA routing rewrite)
  - [x] Enabled Vercel Supabase Marketplace environment variable compatibility (`envPrefix` in `vite.config.ts` and `src/lib/supabase/client.ts`)
  - [x] Streamlined codebase for Vercel + hosted Supabase; removed all Docker container infrastructure and migrated Edge Functions to [`supabase/functions/`](../../supabase/functions)
  - [x] Route-level lazy loading (`React.lazy` + `Suspense`) in [`src/App.tsx`](../../src/App.tsx) to eliminate >500kB monolithic chunk warning
  - [x] Configured Vitest test suite and schema validation tests (`make test`, `pnpm run test`)
  - [x] _Moved to [PLAN-008](./2026-12-15_playbook-launch-readiness.md):_ Lighthouse audit (target 90+/95+) & local business SEO verification
  - [x] _Moved to [PLAN-008](./2026-12-15_playbook-launch-readiness.md):_ Production deployment verification
