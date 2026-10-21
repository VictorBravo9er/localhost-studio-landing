# R&V Studio Architecture Overview

## 1. System Topology & Architecture

R&V Studio is an agency web application and autonomous client outreach platform built for high performance, local business conversions, and automated client lifecycle management.

```mermaid
flowchart TD
    subgraph ClientFacing["Client Facing Vite SPA (rvstudio.site / rvstudio.net)"]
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

    subgraph DataAndIntegrations["Persistence & External Services"]
        Supabase[("Supabase PostgreSQL DB via Envoy API Gateway")]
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
- **Frontend & App Framework**: Vite 6+ with React 19, React Router v7, and TypeScript
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) with custom R&V design tokens (warm stone `#F2E7CB`, `#C9C0A9`, `#9C9583`, `#787265`, `#4F4B42` and obsidian taupe `#1A1917`, `#282622`)
- **Icons & Visuals**: Lucide React
- **Validation & Parsing**: Zod & PapaParse
- **Database & Backend**: Supabase PostgreSQL (`clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, `automation_audit_logs`) via Envoy API Gateway with modern opaque keys (`sb_publishable_...` and `sb_secret_...`) and pure asymmetric ES256 verification.
- **Serverless Edge Layer**: Supabase Edge Functions (`volumes/functions/`) running on Deno Edge Runtime for secret-backed operations (Resend email delivery, Google Gemini LLM generation).
- **Email Delivery**: Resend API (`https://api.resend.com/emails`) with deterministic graceful simulation fallback when key is unconfigured.
- **LLM Engine**: Google Gemini 2.5 Flash API with deterministic local template fallback when key is unconfigured.

## 3. Operational Workflows
1. **Scene 1 (Inbound Intake & Human-in-the-Loop Review)**: Client inquiry submission from Vite SPA $\rightarrow$ validated and stored in Supabase via `inbound-intake` Edge Function $\rightarrow$ alert emailed to RickSnap & VictorBravo9er via Resend $\rightarrow$ developers inspect in Vite Admin UI $\rightarrow$ developer replies with tailored proposal directly to client via `send-dev-reply` Edge Function.
2. **Scene 2 (Outbound CSV & Agentic LLM Pitch Engine)**: Ingestion of structured local business CSV $\rightarrow$ validated via PapaParse & Zod and stored in `outbound_leads` $\rightarrow$ `generate-pitch` Edge Function prompts Gemini 2.5 Flash context-aware pitch based on whether business has website, business type, location, and observed pain points $\rightarrow$ stored in `outbound_pitches` $\rightarrow$ dev review and dispatch via `dispatch-pitch` Edge Function.

## 4. Containerization & Orchestration
The application is containerized using multi-stage Docker builds and orchestrated with Docker Compose with strict internal network isolation:
- **`webapp` (`rv-studio-webapp:latest`)**: Multi-stage Docker image built using `node:24-alpine` + `pnpm` (builder) and `nginx:alpine` (runner). Nginx acts as the **single ingress reverse proxy** exposed outside the Docker network:
  - **Port 3000** (`WEBAPP_PORT`): Serves the compiled Vite React SPA with client-side SPA routing (`try_files $uri $uri/ /index.html`), gzip compression, and proxies Supabase API paths (`/auth/`, `/rest/`, `/storage/`, `/functions/`, `/realtime/`) directly to the internal Envoy gateway (`http://api-gw:8000`).
  - **Port 8000** (`API_GW_HTTP_PORT` / `STUDIO_PORT`): Reverse proxies the official Supabase Studio dashboard interface (`http://studio:3000`) and routes Supabase backend API calls (`/rest/`, `/auth/`, `/storage/`, `/realtime/`, `/functions/`) to Envoy (`http://api-gw:8000`), with WebSocket upgrade support, large header buffer allocations (`large_client_header_buffers 4 32k`), and extended timeouts.
- **Strict Internal Network Isolation**:
  - All other services (`api-gw`, `supavisor`, `db`, `auth`, `rest`, `realtime`, `storage`, `imgproxy`, `meta`, `functions`, `studio`) expose **no host ports** outside the Docker bridge network.
  - They are reachable exclusively inside the Docker network by the `webapp` (Nginx) reverse proxy.
- **`functions`**: Supabase Edge Runtime (`supabase/edge-runtime:v1.77.4`) executing Deno serverless edge functions mounted from `volumes/functions`. Handles secret-backed operations for Resend and Gemini.
- **`studio`**: Official Supabase Studio image (`supabase/studio:2026.10.12-sha-3699278`) providing visual schema inspection, table editors, and query execution for local or connected Supabase instances. Runs on internal port `3000`, reverse-proxied through Nginx.
- **Network**: Shared bridge network connecting the services.

### Self-Hosted Supabase Backend Stack (Official Docker Compose)
The local backend deploys the official Supabase self-hosted Docker specification with the Vite `webapp` integrated as the ingress proxy:
- **`db`** (`supabase/postgres:17.6.1.136`): PostgreSQL 17 database instance configured with the full official Supabase schema/migrations suite (`volumes/db/*.sql`) and custom application tables mounted to `/docker-entrypoint-initdb.d/migrations/99-app-schema.sql:ro` (internal only).
- **`api-gw`** (`envoyproxy/envoy:v1.39.1`): Internal unified API gateway listening at port `8000` with network aliases `envoy` and `kong` routing `/`, `/rest/v1`, `/auth/v1`, `/storage/v1`, and `/functions/v1`. Translates modern opaque keys (`sb_secret_...` and `sb_publishable_...`) into asymmetric ES256 tokens for downstream services, with legacy HS256 tokens rejected (internal only).
- **`studio`** (`supabase/studio:2026.10.12-sha-3699278`): Official dashboard accessible through the Nginx reverse proxy.
- **`rest`** (`postgrest/postgrest:v14.18`): RESTful API layer configured to verify requests strictly using asymmetric ES256 JWKS (`JWT_JWKS`), eliminating shared symmetric secret vulnerability (internal only).
- **`auth`** (`supabase/gotrue:v2.189.0`): User management and JWT issuance (internal only).
- **`supavisor`** (`supabase/supavisor:2.9.13`): High-throughput connection pooler (internal only).
- **`realtime`**, **`storage`**, **`imgproxy`**, **`meta`**, **`functions`**: Official microservices suite for real-time WebSocket subscriptions, S3/blob asset handling, metadata inspection, and edge runtime (internal only).
- **`webapp`** (`rv-studio-webapp:latest`): The sole public ingress gateway serving the Vite React SPA and reverse proxying Supabase Studio and APIs.
