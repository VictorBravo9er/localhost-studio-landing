# LocalHost Studio Architecture Overview

## 1. System Topology & Architecture

LocalHost Studio is an agency web application and autonomous client outreach platform built for high performance, local business conversions, and automated client lifecycle management.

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
- **Code-Splitting & Routing**: On-demand route splitting with `React.lazy()` and `<Suspense>` (`HomePage` vs. `AdminPage`) for minimal initial client payload
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) with custom LocalHost Studio design tokens (warm stone `#F2E7CB`, `#C9C0A9`, `#9C9583`, `#787265`, `#4F4B42` and obsidian taupe `#1A1917`, `#282622`)
- **Typography**: Self-hosted Instrument Sans (variable, weights 400–700) for primary/display text and IBM Plex Mono Regular for terminal-style accents; both are distributed under the SIL Open Font License 1.1 from `public/fonts/`.
- **Public Layout**: The homepage uses the full available viewport width, with `16–32px` header edge padding and `32–48px` main-content edge padding. Desktop section navigation is opened by an accessible circular right-edge click toggle and remains open until the trigger is clicked again; its arrow rotates from left to right while the panel expands and retracts, and mobile navigation remains directly beneath the brand header.
- **Icons & Visuals**: Lucide React
- **Theme**: Global Auto/Dark/Light theme controlled by `data-theme` on the root HTML element and persisted in `localStorage`; Auto mode follows the visitor's OS preference, and both the public header and `/admin` Control Room expose the accessible segmented pill control.
- **Admin Control Room (`/admin`)**: Modular React portal under [`src/components/admin/`](../../src/components/admin/) (`AdminHeader`, `AdminStatsBar`, `AdminInboundTab`, `AdminOutboundTab`, `AdminAuditTab`, `AdminToastStack`, `AdminNotificationBell`) plus [`AdminPortfolioTab.tsx`](../../src/components/AdminPortfolioTab.tsx), gated exclusively on JWT `app_metadata.role = "admin_user"` (matching `public.is_admin()`). Uses canonical `Database["public"]` types from [`database.types.ts`](../../src/lib/supabase/database.types.ts), surfaces explicit `role="alert"` fetch error banners, and keeps ephemeral toast history in `localStorage` (up to 50 items) via the header notification bell.
- **Validation & Parsing**: Zod & PapaParse
- **Testing**: Vitest for unit tests and schema contract validation (`pnpm run test`)
- **Database & Backend**: Hosted Supabase PostgreSQL (`clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, `portfolio_items`, `automation_audit_logs`) with modern opaque keys and ES256 verification.
- **Serverless Edge Layer**: Supabase Edge Functions ([`supabase/functions/`](../../supabase/functions/)) running on Deno Edge Runtime for secret-backed operations (Resend email delivery via `_shared/email.ts`, Google Gemini LLM generation). Explicit `verify_jwt` rules live in [`supabase/config.toml`](../../supabase/config.toml) (`inbound-intake`: `verify_jwt = false`; admin routes: `verify_jwt = true`).
- **Email Delivery**: Resend API (`https://api.resend.com/emails`) with strict `res.ok` error checking, HTML escaping, and deterministic simulation fallback when `RESEND_API_KEY` is unconfigured.
- **LLM Engine**: Google Gemini 2.5 Flash API with server-side deterministic template fallback inside `generate-pitch` when `GEMINI_API_KEY` is unconfigured.

## 3. Operational Workflows

1. **Scene 1 (Inbound Intake & Human-in-the-Loop Review)**: Client inquiry submission from Vite SPA → validated and stored in Supabase via `inbound-intake` Edge Function → alert emailed to **Rupam Krishna Bharali & Vikramjit Borah** (public brand: RickSnap & VictorBravo9er) via Resend → developers inspect in Vite Admin UI → developer replies with tailored proposal directly to client via `send-dev-reply` Edge Function.
2. **Scene 2 (Outbound CSV & Agentic LLM Pitch Engine)**: Ingestion of structured local business CSV → validated via PapaParse & Zod and stored in `outbound_leads` → `generate-pitch` Edge Function prompts Gemini 2.5 Flash context-aware pitch based on whether business has website, business type, location, and observed pain points → stored in `outbound_pitches` → dev review and dispatch via `dispatch-pitch` Edge Function.

## 4. Production Deployment & Local Workflow

### Production Architecture (Vercel + Hosted Supabase)

The application architecture is completely serverless and requires no container orchestration or Docker infrastructure:

- **Frontend Hosting (Vercel)**:
  - The Vite React SPA is deployed directly on **Vercel** (`rvstudio.site` / `rvstudio.net`).
  - Configured via [`vercel.json`](../../vercel.json) with client-side SPA rewrite rules (`/(.*) -> /index.html`) to ensure seamless deep linking and client routing for `/` and `/admin`.
  - Build command: `tsc && vite build` outputting to `dist/`.
- **Backend & Database (Hosted Supabase)**:
  - Connected via the **Vercel Supabase Integration Marketplace**, which automatically provisions and manages:
    - `SUPABASE_URL` / `VITE_SUPABASE_URL`
    - `SUPABASE_ANON_KEY` / `VITE_SUPABASE_PUBLISHABLE_KEY`
  - In [`vite.config.ts`](../../vite.config.ts), `envPrefix: ["VITE_", "SUPABASE_"]` ensures both standard Vite and Vercel marketplace variables are safely accessible in the client bundle.
  - Supabase Edge Functions ([`supabase/functions/`](../../supabase/functions/)) deploy directly to the Supabase Cloud project (`inbound-intake`, `send-dev-reply`, `generate-pitch`, `dispatch-pitch`).
  - Database migrations in [`supabase/migrations/`](../../supabase/migrations/) define the schema for the cloud database.

### Local Development Workflow

Local development runs directly through the official `supabase` CLI (installed in `devDependencies`) and Vite via `pnpm` scripts:

```bash
pnpm run dev:local   # Start local Supabase stack + Vite dev server (port 3001)
# or separately:
pnpm run db:start    # Start local Supabase containers
pnpm run dev         # Start Vite dev server (port 3001)
```

Requires `.env.local` copied from [`.env.dev.example`](../../.env.dev.example):

```bash
cp .env.dev.example .env.local
```

This configures `VITE_DEV_SUPABASE_URL` (`http://127.0.0.1:54321`) and `VITE_DEV_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`). For optional local Nginx SPA preview, use `pnpm run docker:prod`.

| Service                     | Port / URL               |
| --------------------------- | ------------------------ |
| Vite SPA (HMR)              | `http://localhost:3001`  |
| Supabase Gateway / REST API | `http://127.0.0.1:54321` |
| Supabase Studio             | `http://127.0.0.1:54323` |
| PostgreSQL                  | `localhost:54322`        |
| Mailpit (Email Web UI)      | `http://127.0.0.1:54324` |

---

## 5. Database & Edge Function CLI Commands

All Supabase, Deno, and preview commands live directly in [`package.json`](../../package.json) `scripts` (see [ADR-0005](../adr/0005-simplify-supabase-stack.md)). Custom Python wrappers, `Makefile`, and `supabase/schemas/` have been retired.

### Environment Configuration & Precedence

- **Local Dev (`.env.dev.example` → `.env.local`)**: Uses `DEV_` prefixes (`DEV_POSTGRES_URI`, `DEV_SUPABASE_SECRET_KEY`, `VITE_DEV_SUPABASE_URL`, `VITE_DEV_SUPABASE_PUBLISHABLE_KEY`) to prevent accidental collisions with remote production credentials.
- **Production (`.env.example`)**: Contains the standard production environment template with modern publishable and secret keys (`VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`).

### `package.json` Script Reference

```bash
# --- Local Supabase Stack ---
pnpm run db:start               # Start local Supabase containers
pnpm run db:stop                # Stop local Supabase containers
pnpm run db:reset               # Reset local DB (baseline migration + seed.sql)
pnpm run db:types               # Regenerate database.types.ts from local Postgres
pnpm run functions:deploy       # Deploy Edge Functions to local stack

# --- Remote / Linked Supabase Project ---
pnpm run db:status              # Show migration status on remote DB
pnpm run db:push                # Push unapplied migrations to remote DB
pnpm run db:types:remote        # Regenerate database.types.ts from remote DB
pnpm run functions:deploy:remote # Deploy Edge Functions to remote project

# --- Quality & Verification ---
pnpm run functions:check        # Deno type-check all Edge Functions & _shared modules
pnpm run check                  # Biome check
pnpm run lint                   # ESLint
pnpm run test                   # Vitest unit tests
pnpm run build                  # TypeScript type-check & Vite production build
pnpm run docker:prod            # Optional local Nginx SPA preview container
```

For local Edge Function runtime testing (required for `outbound.ts` pitch generation and dispatch since client-side fallbacks were removed), run `pnpm exec supabase functions serve` while local Supabase is started.

---

## 6. Setting Production Admin Passwords

The two co-founder admin accounts on hosted Supabase (`nxwdnupojgudwlpyllvc`) are seeded with `app_metadata.role = "admin_user"` and random placeholder hashes (never reusing the local [`supabase/seed.sql`](../../supabase/seed.sql) default password):

- `rupam.krishna999@gmail.com` (`Rupam Krishna Bharali`)
- `vikramjitborah@gmail.com` (`Vikramjit Borah`)

### Option A — Send Password Recovery Email (Recommended)

1. Open the [Supabase Dashboard](https://supabase.com/dashboard) and select the **localhost studio** project (`nxwdnupojgudwlpyllvc`).
2. Navigate to **Authentication** → **Users**.
3. For each account (`rupam.krishna999@gmail.com`, `vikramjitborah@gmail.com`), open the **...** menu on the right side of the row and click **Send password recovery**.
4. Open the email link and set your own password.

> **Prerequisite:** Verify your **Redirect URL** under **Authentication** → **URL Configuration** allows the domain where `/admin` is hosted (and that SMTP/email delivery is configured in **Authentication** → **Emails** / **SMTP Settings** if sending beyond Supabase's built-in rate limits).

### Option B — Set Password Directly via SQL Editor

If email recovery is not configured yet, run the following in **Supabase Dashboard** → **SQL Editor** (replace `<STRONG_PASSWORD>` with each person's real password; do **not** commit or share it):

```sql
UPDATE auth.users
SET
  encrypted_password = extensions.crypt('<STRONG_PASSWORD>', extensions.gen_salt('bf')),
  updated_at = now()
WHERE email = 'rupam.krishna999@gmail.com';
```

Repeat with `vikramjitborah@gmail.com` (using a separate password).

### Option C — Verify Sign-In

1. Open `/admin` on the deployed site (or local Vite pointing to the remote project).
2. Sign in with your email and new password.
3. Confirm the session carries `app_metadata.role = "admin_user"` and loads the inquiry and outbound queues without `401`/`403` errors.
