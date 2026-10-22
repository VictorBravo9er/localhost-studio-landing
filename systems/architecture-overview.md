# R&V Studio Architecture Overview

## 1. System Topology & Architecture

R&V Studio is an agency web application and autonomous client outreach platform built for high performance, local business conversions, and automated client lifecycle management.

```mermaid
flowchart TD
    subgraph ClientFacing["Client Facing Vite SPA (Vercel: rvstudio.site / rvstudio.net)"]
        Hero["Portfolio, Services, Case Studies & Team"]
        InboundForm["Interactive Inbound Intake Form (Zod + React)"]
        ReviewPortal["Admin Dev Control Room & Proposal Dispatch UI"]
    end

    subgraph EdgeRuntime["Supabase Edge Functions Runtime (Deno)"]
        InboundFn["inbound-intake (/functions/v1/inbound-intake)"]
        ReplyFn["send-dev-reply (/functions/v1/send-dev-reply)"]
        PitchGenFn["generate-pitch (/functions/v1/generate-pitch)"]
        PitchDispatchFn["dispatch-pitch (/functions/v1/dispatch-pitch)"]
    end

    subgraph DataAndIntegrations["Persistence & External Services (Supabase Cloud & APIs)"]
        Supabase[("Supabase Cloud PostgreSQL DB")]
        Resend["Resend API (Email Alerts & Outreach Dispatch)"]
        Gemini["Google Gemini 2.5 Flash API (Outbound Pitch Engine)"]
    end

    InboundForm -->|Validate & Invoke| InboundFn
    InboundFn -->|Persist Inquiries| Supabase
    InboundFn -->|Alert Devs| Resend
    ReviewPortal -->|Direct Query| Supabase
    ReviewPortal -->|Compose & Dispatch| ReplyFn
    ReplyFn -->|Send Proposal| Resend
    ReviewPortal -->|Client CSV Ingestion| Supabase
    ReviewPortal -->|Trigger AI Pitch| PitchGenFn
    PitchGenFn -->|Generate Pitch Copy| Gemini
    PitchGenFn -->|Store Pitches| Supabase
    ReviewPortal -->|Approve & Dispatch| PitchDispatchFn
    PitchDispatchFn -->|Outbound Cold Email| Resend
```

## 2. Tech Stack Specification
- **Frontend & App Framework**: Vite 6+ with React 19, React Router v7, and TypeScript (hosted on Vercel)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) with custom R&V design tokens (warm stone `#F2E7CB`, `#C9C0A9`, `#9C9583`, `#787265`, `#4F4B42` and obsidian taupe `#1A1917`, `#282622`)
- **Icons & Visuals**: Lucide React
- **Validation & Parsing**: Zod & PapaParse
- **Database & Backend**: Hosted Supabase PostgreSQL (`clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, `automation_audit_logs`) with modern opaque keys and ES256 verification.
- **Serverless Edge Layer**: Supabase Edge Functions ([`supabase/functions/`](file:///home/victor/antigravity/R&V/supabase/functions)) running on Deno Edge Runtime for secret-backed operations (Resend email delivery, Google Gemini LLM generation).
- **Email Delivery**: Resend API (`https://api.resend.com/emails`) with deterministic graceful simulation fallback when key is unconfigured.
- **LLM Engine**: Google Gemini 2.5 Flash API with deterministic local template fallback when key is unconfigured.

## 3. Operational Workflows
1. **Scene 1 (Inbound Intake & Human-in-the-Loop Review)**: Client inquiry submission from Vite SPA $\rightarrow$ validated and stored in Supabase via `inbound-intake` Edge Function $\rightarrow$ alert emailed to RickSnap & VictorBravo9er via Resend $\rightarrow$ developers inspect in Vite Admin UI $\rightarrow$ developer replies with tailored proposal directly to client via `send-dev-reply` Edge Function.
2. **Scene 2 (Outbound CSV & Agentic LLM Pitch Engine)**: Ingestion of structured local business CSV $\rightarrow$ validated via PapaParse & Zod and stored in `outbound_leads` $\rightarrow$ `generate-pitch` Edge Function prompts Gemini 2.5 Flash context-aware pitch based on whether business has website, business type, location, and observed pain points $\rightarrow$ stored in `outbound_pitches` $\rightarrow$ dev review and dispatch via `dispatch-pitch` Edge Function.

## 4. Production Deployment & Local Workflow

### Production Architecture (Vercel + Hosted Supabase)
The application architecture is completely serverless and requires no container orchestration or Docker infrastructure:
- **Frontend Hosting (Vercel)**:
  - The Vite React SPA is deployed directly on **Vercel** (`rvstudio.site` / `rvstudio.net`).
  - Configured via [`vercel.json`](file:///home/victor/antigravity/R&V/vercel.json) with client-side SPA rewrite rules (`/(.*) -> /index.html`) to ensure seamless deep linking and client routing for `/` and `/admin`.
  - Build command: `tsc && vite build` outputting to `dist/`.
- **Backend & Database (Hosted Supabase)**:
  - Connected via the **Vercel Supabase Integration Marketplace**, which automatically provisions and manages:
    - `SUPABASE_URL` / `VITE_SUPABASE_URL`
    - `SUPABASE_ANON_KEY` / `VITE_SUPABASE_PUBLISHABLE_KEY`
  - In [`vite.config.ts`](file:///home/victor/antigravity/R&V/vite.config.ts), `envPrefix: ["VITE_", "SUPABASE_"]` ensures both standard Vite and Vercel marketplace variables are safely accessible in the client bundle.
  - Supabase Edge Functions ([`supabase/functions/`](file:///home/victor/antigravity/R&V/supabase/functions)) deploy directly to the Supabase Cloud project (`inbound-intake`, `send-dev-reply`, `generate-pitch`, `dispatch-pitch`).
  - Database migrations in [`supabase/migrations/`](file:///home/victor/antigravity/R&V/supabase/migrations/) define the schema for the cloud database.

### Local Development Workflow
Run Vite directly on your machine without Docker:
```bash
pnpm run dev
```
- Listens at `http://localhost:3000` with instant Hot Module Replacement (HMR).
- Connects directly to the hosted Supabase project via environment variables in `.env.local` (or Vercel CLI `vercel env pull`).
