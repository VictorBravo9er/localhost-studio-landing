# PLAN-006: Admin Portal — Inquiry Lifecycle & Portfolio Management

**Status:** 🟡 DRAFT  
**Owner(s):** VictorBravo9er  
**Created:** 2026-12-08  
**Last Updated:** 2026-12-08  
**Depends On:** [PLAN-005](./2026-12-08_database-backed-portfolio.md)

---

## Objective

Implement the dev-facing Admin Dashboard workflows in [`src/pages/AdminPage.tsx`](../../src/pages/AdminPage.tsx) to manage the full inquiry-to-portfolio lifecycle (`request` → `in_progress` → `completed` → `portfolio_items`).

---

## Scope

1. **Inquiry Lifecycle Controls**:
   - Update inquiry status controls to transition `inbound_inquiries` through `request` → `in_progress` → `completed`.
2. **Promote to Portfolio**:
   - Add a **"Promote to Portfolio"** action on `completed` inquiries.
   - Open a form pre-filled with inquiry context (`company_name`, `business_type`, etc.) so devs can fill in public-facing portfolio fields (`title`, `category`, `location`, `summary`, `tags`, `live_url`) and insert into `portfolio_items` linked via `inquiry_id`.
3. **Portfolio Management**:
   - Add a **Portfolio** section/tab to create, edit, publish/unpublish, reorder (`sort_order`), or archive `portfolio_items`.
