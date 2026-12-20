# ADR-0002: Centralized Site Configuration for Repeated Brand & Contact Variables

- **Status**: Accepted
- **Date**: 2026-12-08
- **Deciders**: VictorBravo9er, RickSnap

## Context

Across the LocalHost Studio website, SEO metadata (`index.html`, JSON-LD, `sitemap.xml`), legal/footer sections, and intake flows, several pieces of text repeat frequently:

- Studio/brand name, tagline, and domain (`localhoststudio.app`)
- Founder names, roles, and bios
- Service locations (Sibsagar, Dibrugarh, Jorhat, Upper Assam)
- Contact details (phone/WhatsApp number, email address, social handles)
- Package pricing and founding-client offer dates/discounts

Hardcoding these as raw inline strings across multiple components and pages creates drift whenever contact details, pricing, or branding change.

## Decision

Store all repeated brand, location, contact, and pricing strings in a single centralized configuration module (e.g., `src/config/site.ts` or `src/lib/constants/site.ts`) and import them wherever needed instead of writing inline raw text.

## Consequences

- **Single source of truth**: Updating a phone number, email, address, or brand name requires changing one file.
- **Consistency**: UI copy, structured data, and forms stay synchronized.
- **Scope**: Applies to all new and refactored UI components, metadata helpers, and intake forms.
