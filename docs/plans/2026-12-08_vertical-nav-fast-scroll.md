# Plan: Vertical Right-Border Desktop Nav, Mobile Nav Under Logo & Fast Smooth Scroll

> **Status:** 🟢 COMPLETED

## Goal Description

Update the navigation layout and anchor scrolling behavior in [HomePage.tsx](../../src/pages/HomePage.tsx):

1. **Desktop (`md:` and above):** Move the navigation links out of the top header bar and into a vertical navigation rail pinned to the right border of the viewport.
2. **Mobile (`< md`):** Display the navigation links directly underneath the website name/logo in the header.
3. **Fast Smooth Scroll:** Intercept anchor clicks (`#differentiators`, `#packages`, `#portfolio`, `#team`, `#intake`, `#`) and animate scrolling to the target element ID with a fast, responsive duration (`350ms` ease-out cubic, respecting `prefers-reduced-motion`).

## Deliverables

- [x] Add `scrollToSection` helper in [HomePage.tsx](../../src/pages/HomePage.tsx) with `350ms` ease-out cubic animation and `72px` header offset.
- [x] Render mobile navigation links directly under the brand logo in `<header>`.
- [x] Render desktop vertical navigation rail pinned to the right border (`fixed right-4 top-1/2 -translate-y-1/2`).
- [x] Verify TypeScript compilation and Vite production build (`npm run build`).
