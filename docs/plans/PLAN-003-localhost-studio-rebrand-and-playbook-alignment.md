# PLAN-003: LocalHost Studio Rebrand & Playbook Alignment

- **Status**: 🟣 COMPLETED
- **Owner(s)**: RickSnap, VictorBravo9er
- **Created**: 2026-12-08
- **Source**: [Web Services Venture Playbook](../playbook/README.md) ([Brand & Strategy](../playbook/brand-and-strategy.md) · [Packages & Pricing](../playbook/packages-and-pricing.md) · [Outreach & Sales](../playbook/outreach-and-sales.md) · [Templates & Contracts](../playbook/templates-and-contracts.md) · [Launch & Legal](../playbook/launch-and-legal.md))
- **Related ADR**: [ADR-0002: Centralized Site Configuration for Repeated Brand & Contact Variables](../adr/0002-centralized-site-config-variables.md)

---

## Objective

Align the public website, SEO metadata, pricing, and client intake flow with the **LocalHost Studio** venture playbook targeting small physical businesses in **Sibsagar, Dibrugarh, and Jorhat (Upper Assam)**.

---

## Scope of Changes

### 1. Brand, Domain & SEO Metadata

- [x] Centralize repeated brand, location, contact, and pricing strings in a shared site config module (per [ADR-0002](../adr/0002-centralized-site-config-variables.md))
- [x] Rebrand **R&V Studio** → **LocalHost Studio** across UI, header/footer, and team bios
- [x] Add terminal-prompt / blinking-cursor logo motif and tagline (_"Your shop, online. Built close to home."_)
- [x] Update `index.html`, `public/robots.txt`, `public/sitemap.xml`, and JSON-LD `ProfessionalService` schema to `localhoststudio.app` and Upper Assam (`Sibsagar`, `Dibrugarh`, `Jorhat`)

### 2. Positioning & Local Differentiators

- [x] Update hero and services copy for Upper Assam small businesses (restaurants/cafes, homestays/hotels, clinics, coaching centres, jewellers, handloom/textile, sweet shops, hardware/electronics)
- [x] Highlight core differentiators: in-town shop visits, **Assamese & English** bilingual support, **WhatsApp ordering & UPI** built-in, fixed upfront pricing, and local support

### 3. Packages, Pricing & Founding-Client Offer

- [x] Add fixed-price **Build Packages** section (₹):
  - **Starter: Online Presence** — ₹14,999 (Founding: ₹10,499)
  - **Business** — ₹29,999 (Founding: ₹20,999)
  - **Store** — ₹59,999 (Founding: ₹41,999)
  - **Custom app** — From ₹1,00,000
  - **Site Rescue audit** — ₹2,999 (credited toward redesign)
- [x] Add **30% Founding-Client Offer** banner/callout (through March 2027, in exchange for case study, testimonial, and social post)
- [x] Add **Maintenance / Care Plans** section marked as **Coming Soon** (Basic ₹2,000/mo, Standard ₹4,500/mo, Store/App ₹9,000/mo; 15% off yearly)

### 4. Intake Form, Schema & CTAs

- [x] Update `InboundIntakeSchema` and multi-step intake form options to match the ₹ packages and Site Rescue audit
- [x] Add **WhatsApp click-to-chat** CTA alongside the discovery call / intake form
- [x] Update portfolio/case study section with LocalHost Studio's own site as the first portfolio piece and slots for the first 3 founding clients

### 5. Verification & Sync

- [x] Run `pnpm run test` and `pnpm run build`
- [x] Update `docs/systems/` if schema or intake contracts change
