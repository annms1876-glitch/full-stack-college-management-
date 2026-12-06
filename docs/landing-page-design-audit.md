# CampusPulse Landing Page — Design Audit and Handoff

**Status:** Landing page is the first implementation milestone. Authenticated student, faculty, and admin screens remain unchanged.

## Repository and stack

The repository is a Node.js project with shared test and production-build scripts. The student-facing experience is primarily HTML/CSS/JavaScript, with prebuilt Tailwind styles used in the app screens. Faculty and admin portals are separate Vite applications. Clerk handles identity and Supabase provides data services. The same-origin entry routes remain `/`, `/login`, `/feed`, `/faculty/`, and `/admin/`.

This milestone changes the landing-page presentation and client-side navigation behavior only. It does not change API contracts, auth logic, data models, or role authorization. New public signup remains student-only; faculty and admin entry still uses provisioned accounts.

## Concise design audit

| Area | Finding and principle | First-milestone response / remaining scope |
|---|---|---|
| Hierarchy | The landing page needed a clearer first action and a faster explanation of what CampusPulse is. | Added a high-contrast hero, one primary CTA, a secondary explore link, a three-step value story, and a distinct role-access section. |
| Typography | Small supporting text and labels competed with the main message. | Established DM Sans for body/UI, Manrope for display, and Georgia for selected emphasis; increased key body and card copy sizes. |
| Contrast | The previous role-note pairing measured 3.95:1, below the 4.5:1 AA threshold for normal text. | Reworked representative text pairs; checks measured 5.85:1 for muted body copy, 5.83:1 for role-card copy, and 7.30:1 for the access note. The lime CTA pairing measured 12.74:1. Dark-mode muted body copy measured 7.92:1. [2] |
| Spacing and layout | The value narrative read as a strip rather than a sequence. | Introduced a 4–64px spacing scale, three ordered cards, consistent card radii, and responsive section gutters. |
| Mobile behavior | Small-screen navigation and card stacking needed explicit behavior. | Added a menu button with `aria-expanded`, close-on-link and Escape behavior, plus single-column value and role cards below 700px. A 390×844 browser render was checked for clipping and overflow. |
| Loading, empty, and error states | The landing page is static and has no data-driven loading/empty/error state. | Not applicable to this page. Authenticated data screens were not redesigned in this milestone; their full state inventory is a next-stage audit item. |
| Forms | The existing login flow has labeled required fields, password visibility controls, and status messaging. | Preserved the existing form/auth behavior; no authentication code or form contracts were changed. A broader form-consistency pass is deferred. |
| Navigation | Student, faculty, and admin access must remain account-driven rather than suggesting a client-side role picker. | Added explicit role descriptions and paths while preserving same-origin routes and the trusted-account explanation. |
| Accessibility | Keyboard access, focus visibility, motion preference, and meaningful structure needed to be first-class. | Added a skip link, semantic sections and ordered list, visible keyboard focus, keyboard-operable mobile menu, and reduced-motion handling. The walkthrough pauses for reduced-motion preference, data-saving mode, or a hidden tab. |
| Perceived performance | Hero media should not needlessly load or move for users who opt out of motion or data use. | Kept video `preload="metadata"`; playback is paused for reduced motion, `saveData`, and hidden-page states. A later performance pass should measure the media and font transfer costs. |
| App shell and core screens | The requested broader redesign spans multiple authenticated portals. | Deliberately deferred to keep this change incremental and preserve existing product behavior. |

Contrast checks are representative foreground/background pair calculations, not an automated scan of every interactive state. WCAG 2.2 SC 1.4.3 sets 4.5:1 for normal text and 3:1 for large text, with stated exceptions. [2]

## Design-system tokens and component inventory

The landing-page tokens are defined in `campuspulse-frontend/public/home.css`. The palette retains the existing forest/ink and lime identity while giving the hero stronger separation from the light content surfaces.

| Token group | Values |
|---|---|
| Core palette | Ink `#17241e`; paper `#f7f6f1`; surface `#fffefa`; forest `#345f47`; lime `#d8f078`; border `#dedfd6` |
| Typography | DM Sans (body/UI); Manrope (display); Georgia (editorial emphasis); body 14/16px; label 12px |
| Spacing | 4, 8, 12, 16, 24, 32, 48, and 64px |
| Radius and elevation | Control 10px; card 18px; pill 999px; card shadow `0 20px 48px rgba(14, 28, 19, .2)` |
| Interaction | 3px `:focus-visible` outline with 4px offset; 48px minimum button height; sticky header with anchor scroll padding |
| Responsive behavior | Breakpoints at 950px and 700px; fluid gutters and type via `clamp()`; single-column content on narrow viewports |
| Dark mode | Overrides primary text/surfaces/borders/actions and role-card surfaces under `html.dark` |

**Implemented landing-page primitives:** brand/header, primary navigation and mobile menu, skip link, pill buttons and text links, hero media panel with caption and informational notes, ordered feature cards, student/faculty/admin access cards, role note, closing CTA, and footer. Focus and reduced-motion rules are shared across these primitives.

**Next reusable UI candidates:** standard app-shell navigation, field/help/error patterns, status/toast messages, loading skeletons, empty/error states, data-list filters, and responsive card/table patterns. The current landing-page tokens establish a direction; the next pass should consolidate the older portal styles onto shared tokens rather than treating this landing-page layer as a complete design-system migration.

## Motion reference and rationale

The visual direction was informed by Motion Sites’ “CRT Dive,” shown in its Featured gallery under the Community category. Motion Sites does not label that example as an award winner, so this handoff treats it as a Featured community reference—not a verified award-winning site. [1] The redesign borrows a community-first narrative cue while keeping CampusPulse’s own forest-green/lime identity, routes, and role semantics.

## Prioritized next milestones

1. **P1 — Authenticated app-shell audit:** map student, faculty, and admin navigation, key tasks, permission boundaries, and responsive behavior before changing core screens.
2. **P1 — State patterns:** document and standardize loading, empty, success, and error states for data-driven lists and forms without changing backend behavior.
3. **P2 — Shared system adoption:** migrate repeated portal typography, color, spacing, focus, and component patterns to reusable tokens with regression coverage.
4. **P2 — Accessibility/performance validation:** check full keyboard flows, contrast across all states and themes, and real mobile behavior; run Lighthouse against the same routes/device/settings before and after the wider app-shell work.

## Verification and limits

- `npm test`: **82 passed, 0 failed**.
- `npm run build:vercel`: completed successfully for the student, faculty, and admin outputs.
- Local route smoke checks previously returned HTTP 200 for `/`, `/login`, `/feed`, `/faculty/`, `/admin/`, `/home.css`, and `/walkthrough.css`.
- Desktop and 390px mobile preview captures are included below.
- **Lighthouse scores were not measured**, so no before/after score is claimed. Build output reported an outdated `caniuse-lite` database; that warning is separate from this landing-page change.

### Preview captures

![CampusPulse landing page, desktop 1440×1100](assets/landing-desktop-1440x1100.png)

![CampusPulse landing page, mobile 390×844](assets/landing-mobile-390x844.png)

## References

[1]: https://motionsites.ai/?prompt=crt-dive "CRT Dive on Motion Sites"
[2]: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html "Understanding WCAG 2.2 Success Criterion 1.4.3"
