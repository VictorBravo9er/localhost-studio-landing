# Plan: Vertical Right-Border Desktop Nav, Mobile Nav Under Logo & Fast Smooth Scroll

> **Status:** 🟢 COMPLETED

## Goal Description

Update the navigation layout and anchor scrolling behavior in [HomePage.tsx](../../src/pages/HomePage.tsx):

1. **Desktop (`md:` and above):** Move the navigation links out of the top header bar and behind a circular right-edge trigger. Clicking the trigger opens the vertical navigation panel and leaves it open until the trigger is clicked again. The trigger arrow points left while collapsed and rotates right while open.
2. **Mobile (`< md`):** Display the navigation links directly underneath the website name/logo in the header.
3. **Fast Smooth Scroll:** Intercept anchor clicks (`#differentiators`, `#packages`, `#portfolio`, `#team`, `#intake`, `#`) and animate scrolling to the target element ID using the browser-native smooth-scroll API, with a `72px` header offset and `prefers-reduced-motion` support.

## Deliverables

- [x] Add an Edge-compatible `scrollToSection` helper in [HomePage.tsx](../../src/pages/HomePage.tsx) using native smooth scrolling, a `72px` header offset, and reduced-motion support.
- [x] Render mobile navigation links directly under the brand logo in `<header>`.
- [x] Render a circular right-edge click toggle that keeps the desktop vertical navigation panel open until clicked again.
- [x] Verify TypeScript compilation and Vite production build (`npm run build`).
