# R&V Studio Architecture Overview

## 1. System Topology & Architecture

R&V Studio is an agency web application and autonomous client outreach platform built for high performance, local business conversions, and automated client lifecycle management.

```mermaid
flowchart TD
    subgraph ClientFacing["Client Facing (rvstudio.site / rvstudio.net)"]
        Hero["Portfolio, Services, Case Studies & Team"]
        InboundForm["Interactive Inbound Intake Form (Zod + React Hook Form)"]
    end

    subgraph ServerLayer["Next.js Server Layer (App Router)"]
        InboundAction["Server Action: /api/inbound or serverActions"]
        OutboundPipeline["Admin Pipeline & CSV Parser"]
        ReviewPortal["Dev Review & Inbound Quick-Reply / Admin UI"]
        AgentEngine["Agentic LLM Outreach Engine (Gemini / OpenAI)"]
    end

    subgraph DataAndIntegrations["Persistence & External Services"]
        Supabase[("Supabase PostgreSQL DB")]
        Resend["Resend SDK (Email Alerts & Outreach Dispatch)"]
    end

    InboundForm -->|Validate & Submit| InboundAction
    InboundAction -->|Persist Inquiries| Supabase
    InboundAction -->|Alert Devs| Resend
    ReviewPortal -->|Review & Send Reply| Resend
    OutboundPipeline -->|Upsert Leads| Supabase
    AgentEngine -->|Read Leads & Write Pitches| Supabase
    AgentEngine -->|Approved Outbound Dispatch| Resend
```

## 2. Tech Stack Specification
- **Frontend & App Framework**: Next.js 15+ (App Router, React 19, TypeScript)
- **Styling**: Tailwind CSS with custom R&V design tokens (warm stone `#F2E7CB`, `#C9C0A9`, `#9C9583`, `#787265`, `#4F4B42` and obsidian taupe `#1A1917`, `#282622`)
- **Icons & Visuals**: Lucide React
- **Validation**: Zod
- **Database**: Supabase PostgreSQL (`clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, `automation_audit_logs`)
- **Email Delivery**: Resend SDK (`resend`)
- **LLM Engine**: Google Gen AI SDK (`@google/genai` or `@google/generative-ai`)

## 3. Operational Workflows
1. **Scene 1 (Inbound Intake & Human-in-the-Loop Review)**: Client inquiry submission $\rightarrow$ validated and stored in Supabase $\rightarrow$ alert emailed to RickSnap & VictorBravo9er via Resend $\rightarrow$ developers inspect in review UI $\rightarrow$ developer replies with tailored proposal directly to client via Resend.
2. **Scene 2 (Outbound CSV & Agentic LLM Pitch Engine)**: Ingestion of structured local business CSV $\rightarrow$ stored in `outbound_leads` $\rightarrow$ LLM generates context-aware pitch based on whether business has website, business type, location, and observed pain points $\rightarrow$ stored in `outbound_pitches` $\rightarrow$ dev review and dispatch.
