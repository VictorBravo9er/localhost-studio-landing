# PLAN-005: Database-Backed Portfolio & Inquiry-to-Portfolio Lifecycle

**Status:** 🟣 COMPLETED  
**Owner(s):** VictorBravo9er  
**Created:** 2026-12-08  
**Last Updated:** 2026-12-08

---

## Objective

Replace the hardcoded `SITE_CONFIG.portfolio` array in [`src/config/site.ts`](../../src/config/site.ts) (including the self-referential `localhost-studio` entry) with a database-backed `portfolio_items` table, and implement the end-to-end inquiry-to-portfolio lifecycle managed from [`AdminPage.tsx`](../../src/pages/AdminPage.tsx).

---

## End-to-End Lifecycle

1. **Request (`inbound_inquiries`)**: A prospective client submits the intake form; the entry is logged in `inbound_inquiries` with status `request`.
2. **Approval (`in_progress`)**: Devs review and approve the inquiry in the Admin Dashboard, updating its status to `in_progress`.
3. **Completion & Promotion (`completed` → `portfolio_items`)**: Once finished and handed over, devs mark the inquiry `completed` and promote it to `portfolio_items` via the Admin Dashboard, filling in the public-facing portfolio details (`title`, `category`, `location`, `summary`, `tags`, `live_url`, etc.).

---

## Scope & Implementation Plan

### 1. Database Schema & Migration (`supabase/migrations/`)

- Generate migration via `npx supabase migration new create_portfolio_items_table`:
  - **`public.portfolio_items`**:
    - `id` (`uuid`, PK, `gen_random_uuid()`)
    - `inquiry_id` (`uuid`, nullable FK → `inbound_inquiries(id)` `ON DELETE SET NULL`)
    - `slug` (`text`, unique, not null)
    - `title` (`text`, not null)
    - `category` (`text`, not null)
    - `location` (`text`, not null)
    - `status` (`text`, not null, check `('live', 'founding-slot', 'archived')`)
    - `summary` (`text`, not null)
    - `tags` (`text[]`, not null, default `'{}'`)
    - `live_url` (`text`, nullable)
    - `sort_order` (`integer`, not null, default `0`)
    - `is_published` (`boolean`, not null, default `true`)
    - `created_at` (`timestamptz`, not null, default `now()`)
    - `updated_at` (`timestamptz`, not null, default `now()`)
  - **Inquiry status alignment**: Ensure `inbound_inquiries.status` supports `request`, `in_progress`, and `completed` (and any existing statuses).
  - **RLS Policies**:
    - Public `SELECT` on `portfolio_items` for `anon` and `authenticated` where `is_published = true`.
    - Full `INSERT` / `UPDATE` / `DELETE` restricted to `admin` role.
  - **Seed Data**: Seed the 3 founding client slots (`founding-slot-1`, `founding-slot-2`, `founding-slot-3`); omit `localhost-studio`.

### 2. Frontend Data Layer & Public Portfolio (`src/`)

- Remove `portfolio` from `SITE_CONFIG` in [`src/config/site.ts`](../../src/config/site.ts).
- Add a portfolio service/helper to fetch published `portfolio_items` from Supabase ordered by `sort_order ASC, created_at ASC`.
- Update [`src/pages/HomePage.tsx`](../../src/pages/HomePage.tsx) to fetch from Supabase with loading and empty/error states (no mock fallback), and update the `#portfolio` heading copy to remove the self-referential "flagship build" wording.

### 3. Documentation Sync

- Update [`docs/systems/database-schema.md`](../systems/database-schema.md) with `portfolio_items` and its relationship to `inbound_inquiries`.
- Update [`supabase/migrations/README.md`](../../supabase/migrations/README.md) with the new migration.

> **Follow-up:** Admin Dashboard inquiry status workflow (`request` → `in_progress` → `completed`) and portfolio promotion/CRUD UI are tracked separately in [PLAN-006](./2026-12-08_admin-portal-portfolio-lifecycle.md).
