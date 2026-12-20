# Autonomous Intake & Outreach Pipeline Specification

This document details the mechanics and integration patterns of the two core LocalHost Studio pipelines.

---

## 1. Scene 1: Inbound Intake & Developer Review Loop

```mermaid
sequenceDiagram
    autonumber
    actor Client as Local Business Client
    participant Web as Next.js Inbound Form
    participant DB as Supabase DB
    participant Mail as Resend SDK
    actor Devs as RickSnap & VictorBravo9er

    Client->>Web: Submits project scope & contact info
    Web->>DB: Validates Zod schema & inserts client + inbound_inquiry
    Web->>Mail: Sends internal alert email to team with review links
    Mail-->>Devs: Developer alert received in inbox
    Devs->>Web: Opens review interface & inspects requirements
    Devs->>Mail: Triggers customized reply / readout email
    Mail-->>Client: Tailored proposal / consultation confirmation delivered
```

### Inbound Data Validation

Form input is strictly typed and validated using Zod:

- `name`: string, min 2 chars
- `email`: valid email
- `phone`: optional phone
- `company_name`: string, min 2 chars
- `website`: optional URL
- `business_type`: selected business category
- `project_type`: `new_app` | `upgrade_redesign` | `landing_optimization`
- `budget_range`: `$2k-$5k` | `$5k-$10k` | `$10k+`
- `target_timeline`: string
- `scope_details`: text explanation of needs

---

## 2. Scene 2: Outbound CSV Ingestion & Agentic LLM Pitch Engine

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer / Operator
    participant Parser as CSV Ingestion Engine
    participant DB as Supabase DB
    participant LLM as Agentic LLM Pitch Engine
    participant Mail as Resend Outbound

    Dev->>Parser: Uploads or runs structured CSV import
    Parser->>DB: Validates & upserts into outbound_leads
    Dev->>LLM: Triggers Pitch Generation for pending leads
    loop For each lead
        LLM->>LLM: Checks has_website flag & evaluates pain points
        alt has_website is false
            LLM->>LLM: Drafts "New Website Creation" pitch (Local SEO & mobile capture)
        else has_website is true
            LLM->>LLM: Drafts "Modernization & Upkeep" pitch (Speed, redesign & maintenance)
        end
        LLM->>DB: Saves generated pitch to outbound_pitches (status: draft)
    end
    Dev->>DB: Reviews / edits pitch drafts
    Dev->>Mail: Approves and dispatches email via Resend
```

### Pitch Generation Strategy

- **Case 1: No Website (`has_website == false`)**:
  - Focus: Missed local customer revenue, lack of credibility, Google Maps / mobile discovery gap.
  - Offer: Custom fast-loading website, custom domain setup, local SEO package.
- **Case 2: Existing Website (`has_website == true`)**:
  - Focus: Observed friction from notes (e.g., slow load times, outdated design, poor mobile experience, broken links).
  - Offer: Performance overhaul, modern tech stack migration (Next.js), ongoing monthly upkeep and maintenance plan.
