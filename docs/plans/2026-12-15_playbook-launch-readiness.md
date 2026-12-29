# PLAN-008: Playbook Codebase Launch Readiness (Legal Pages, Demo Sites & Audit)

**Status:** 🔵 IN PROGRESS  
**Owner(s):** RickSnap, VictorBravo9er  
**Created:** 2026-12-15  
**Last Updated:** 2026-12-29  
**Source:** [Web Services Venture Playbook](../playbook/README.md) ([Brand & Strategy](../playbook/brand-and-strategy.md) · [Outreach & Sales](../playbook/outreach-and-sales.md) · [Templates & Contracts](../playbook/templates-and-contracts.md) · [Launch & Legal](../playbook/launch-and-legal.md))  
**Depends On:** [PLAN-001](./PLAN-001-portfolio-and-client-readout-pipeline.md), [PLAN-003](./PLAN-003-localhost-studio-rebrand-and-playbook-alignment.md), [PLAN-007](./2026-12-11_intake-approvals-and-two-user-admin-auth.md)

---

## Objective

Complete all remaining **codebase deliverables** required by the LocalHost Studio venture playbook before public launch and in-person outreach, folding in the remaining Phase 4 audit and deployment verification items from [PLAN-001](./PLAN-001-portfolio-and-client-readout-pipeline.md).

> **Scope Boundary (Code vs. Ops):** Non-code operational items (founders' agreement, partnership deed, PAN/current account, Udyam, lawyer contract review, social handles, Google Business Profile, 30-target list, weekly 15-contact outreach) remain tracked in [Launch & Legal](../playbook/launch-and-legal.md) and [Brand & Strategy](../playbook/brand-and-strategy.md).

---

## Checklist

### Phase 1: Legal & Disclosure Routes

Per [Launch & Legal](../playbook/launch-and-legal.md) (_"Privacy Policy and Terms of Service before collecting visitor data"_) and [Brand & Strategy](../playbook/brand-and-strategy.md) (_"disclosure of AI-assisted delivery"_):

- [x] Add `/privacy` route and page covering inbound inquiry data collection, Supabase/Resend processing, and contact/deletion requests using [src/config/site.ts](../../src/config/site.ts).
- [x] Add `/terms` route and page covering fixed-price build terms, 50/50 payment schedule, 30-day bug-fix warranty, client-owned hosting/domain, and AI-assisted delivery disclosure aligned with [Templates & Contracts](../playbook/templates-and-contracts.md).
- [x] Wire `/privacy` and `/terms` links into the public footer in [src/pages/HomePage.tsx](../../src/pages/HomePage.tsx) and register routes in [src/App.tsx](../../src/App.tsx) and [public/sitemap.xml](../../public/sitemap.xml).

### Phase 2: Three Labeled Sample Sites (Phone Demo Suite)

> **Superseded (2026-12-29):** Per [PLAN-012](./2026-12-29_admin-portal-overhaul.md), the `/demos/*` suite (`src/pages/demos/*`, `src/components/DemoBanner.tsx`), `/demos/*` routes in `src/App.tsx`, and the `{/* Sample Demo Suite */}` block in `src/pages/HomePage.tsx` were removed so portfolio cards link directly to each client's external `live_url`.

Per [Launch & Legal](../playbook/launch-and-legal.md) (_"Show a labeled sample site on your phone — one each for a restaurant, a clinic, and a shop with invented brands"_):

- [x] ~~Build 3 mobile-first, clearly labeled sample sites with invented Upper Assam brands~~ _(removed 2026-12-29; superseded by external `live_url` portfolio links)_:
  - [x] ~~Restaurant sample site (`/demos/restaurant`) — menu/catalog, WhatsApp ordering CTA, location/hours~~
  - [x] ~~Clinic / Dental practice sample site (`/demos/clinic`) — services, doctor info, appointment/WhatsApp booking CTA~~
  - [x] ~~Local shop / retail sample site (`/demos/shop`) — product showcase, UPI/WhatsApp enquiry flow, Assamese/English toggle~~
- [x] ~~Register lazy-loaded `/demos/*` routes in [src/App.tsx](../../src/App.tsx) with a visible `"Sample Demo · LocalHost Studio"` banner and back-to-studio navigation.~~ _(removed 2026-12-29)_
- [x] ~~Link the 3 sample demos from the portfolio/work section on [src/pages/HomePage.tsx](../../src/pages/HomePage.tsx) alongside the founding-client slots.~~ _(removed 2026-12-29)_
- [x] Add a persistent, accessible Auto/Dark/Light theme selector to the global site header, with Auto mode following system preference.
- [x] Restore homepage navigation smooth scrolling in Microsoft Edge using the native browser scroll API with sticky-header and reduced-motion support.
- [x] Replace the previous Roboto/Cinzel web-font dependency with self-hosted Instrument Sans and IBM Plex Mono under the SIL Open Font License, matching the typography direction of the Claviq reference.
- [x] Expand the public homepage to the full available viewport width and replace the persistent desktop rail with a circular right-edge click toggle that keeps the navigation panel open until clicked again.

### Phase 3: Quality Gates, Lighthouse Audit & SEO Verification

Per [Brand & Strategy](../playbook/brand-and-strategy.md) (_"mobile performance 90+, basic accessibility checks, WhatsApp click-to-chat"_) and [PLAN-001](./PLAN-001-portfolio-and-client-readout-pipeline.md) Phase 4:

- [ ] Run Lighthouse audit on production build (`pnpm run build` + preview) targeting **90+ Mobile Performance** (95+ overall), **95+ Accessibility**, and **95+ SEO**; fix any flagged issues.
  - **2026-12-29 PageSpeed Insights baseline (`https://localhost-studio.vercel.app`, Lighthouse 13.9.0):**
    - Mobile: Performance **100** (FCP `0.9s`, LCP `0.9s`, TBT `0ms`, CLS `0`, SI `2.0s`) · Accessibility **92** · Best Practices **100** · SEO **100**
    - Desktop: Performance **100** (FCP `0.2s`, LCP `0.2s`, TBT `0ms`, CLS `0.001`, SI `1.0s`) · Accessibility **92** · Best Practices **100** · SEO **100**
    - **Remaining to hit 95+ Accessibility** _(deferred to avoid conflicts with concurrent **PLAN-011** work; live Vercel build also predates the 2026-12-29 `/demos/*` removal)_:
      - [src/pages/HomePage.tsx](../../src/pages/HomePage.tsx): wrap sections between header/nav and `<footer>` in a `<main>` landmark (`L194–L590`).
      - [src/pages/HomePage.tsx](../../src/pages/HomePage.tsx): fix skipped heading order (`<h4>` → `<h3>`) on portfolio slot cards (`L477–L479`) and founder cards (`L533–L535`).
      - [src/pages/HomePage.tsx](../../src/pages/HomePage.tsx): replace hardcoded `text-[#B8860B]` badges/labels with `text-(--accent-gold)` so light-mode contrast follows CSS tokens.
      - [src/index.css](../../src/index.css): darken light-mode `:root` tokens `--text-secondary` (`#787265`) and `--accent-gold` (`#b8860b`) (`L31–L42`) to resolve the 190 desktop / 205 mobile flagged contrast elements (including labels inherited by [src/components/InboundIntakeForm.tsx](../../src/components/InboundIntakeForm.tsx)).
- [x] Verify `index.html`, `public/robots.txt`, `public/sitemap.xml`, and JSON-LD `ProfessionalService` metadata for `localhoststudio.app` and Upper Assam towns (`Sibsagar`, `Dibrugarh`, `Jorhat`).
- [x] Run `pnpm run test` and `pnpm run build` with zero errors or warnings.

### Phase 4: Production Deployment Verification

Per [PLAN-001](./PLAN-001-portfolio-and-client-readout-pipeline.md) Phase 4 and [Launch & Legal](../playbook/launch-and-legal.md) (Week 3):

- [x] Verify Vercel production deployment on `https://localhost-studio.vercel.app` (temporary live link) including SPA fallback routing ([vercel.json](../../vercel.json)) for `/`, `/admin`, `/privacy`, `/terms`, and `/demos/*` (all returned HTTP `200`; `/demos/*` subsequently removed 2026-12-29 per [PLAN-012](./2026-12-29_admin-portal-overhaul.md)).
- [x] Verify live Supabase Edge Functions (`inbound-intake`, `send-dev-reply`, `generate-pitch`, `dispatch-pitch`) — all 4 deployed (`ACTIVE` v4) to `nxwdnupojgudwlpyllvc` with JWT modes verified (`verify_jwt = false` on `inbound-intake`, `true` on admin 3) and live `400`/`401` probes passing per [PLAN-010](./2026-12-28_simplify-supabase-stack.md) §6.2; prod admin passwords set (`2026-12-29`).
- [ ] Smoke-test Scene 1 intake submission end-to-end on **remote prod** (full lifecycle already passed locally against Docker Supabase with simulated Resend in [PLAN-010](./2026-12-28_simplify-supabase-stack.md) §6.3; previously verified `/demos/*` mobile rendering at `390×844` before removal).
