---
id: "003"
title: "Redesign website with an original non-template visual system"
type: "refactor"
status: "done"
created_at: "2026-12-16"
updated_at: "2026-12-16"
---

# [Refactor] Redesign website with an original non-template visual system

## Description
Replace the shared design-stock template styling with a bespoke visual system for
w0011-specialty-teahouse-menu, including its own typography, layout rhythm, component shapes, navigation
treatment, catalog presentation, detail composition, bands, and overlay chrome.

## Acceptance Criteria
- [x] Shared template stylesheets retired in favor of a single bespoke `src/styles/site.css`
- [x] Typography pairing replaced with a distinct display and body family set
- [x] Header, hero, cards, catalog, detail, journal, info, modal, and drawer all restyled
- [x] Responsive layouts pass overflow checks at mobile, tablet, and desktop widths
- [x] Playwright suite and axe accessibility checks pass
- [x] Verification evidence regenerated at 100/100 revision 2

## Context / Notes
- Design direction: Quiet tea ritual Japanese editorial: centered wordmark, enso ring hero, circular tea halos, vertical staggered catalog rhythm, hairline fact rows, centered article measure, and washi overlay panels.
- Previous shared files removed: tokens.css, base.css, layout.css, catalog.css, detail.css, overlay.css, info.css
- Tests: `npx playwright test --config tests/playwright.config.js`
