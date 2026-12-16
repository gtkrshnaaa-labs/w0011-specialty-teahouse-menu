# Product Requirements Document: Leaf & Kettle Tea House

- Repository: `w0011-specialty-teahouse-menu`
- Concept: Specialty tea house menu
- Owner: gtkrshnaaa
- Status: Implemented (v1)
- Design direction: Soft sage warm editorial

## 1. Product Summary
Leaf & Kettle is a design stock site for a specialty tea house. It organizes teas by type and origin, explains brewing clearly, supports a tasting flight tray, and gives the tea house a calm editorial anchor for journal notes and visits.

## 2. Goals
- Present teas with origin, harvest, oxidation, and tasting notes.
- Make brewing methods approachable and repeatable at home.
- Let visitors assemble a tasting flight before visiting.
- Keep the experience warm, editorial, and lightweight.

## 3. Non-Goals
- No online tea checkout or subscription billing.
- No live table reservations or POS integration.
- No wholesale ordering portal in the first build.

## 4. Target Audience
Tea curious guests, home brewers, and visitors looking for a calm counter and a clear menu.

## 5. Brand and Visual Direction
Soft sage warm editorial theme: warm bone canvas, sage accents, Fraunces display headings, DM Sans body copy, obsidian primary buttons, hairline borders, and generous breathing room.

## 6. Routes and Information Architecture
| Route | Purpose |
| --- | --- |
| `index.html` | Home with hero, featured teas, brewing teaser, journal preview, and visit CTA |
| `pages/menu.html` | Tea menu with search, tea type filters, and tasting flight tray |
| `pages/teas/<slug>.html` | Tea detail with origin, tasting notes, and brewing recipe |
| `pages/brewing.html` | Brewing method guide with ratios and timing |
| `pages/journal.html` | Tea origin and harvest journal |
| `pages/visit.html` | Hours, address, tasting bar notes, and visit planning |

## 7. Content Model
- Tea: name, slug, type, origin, garden, harvest, oxidation, roast, tasting notes, price, brew recipe.
- Brew method: name, vessel, leaf amount, water volume, temperature, time, steps.
- Journal post: title, slug, category, date, excerpt, body, related tea.

## 8. MVP Features
- Tea menu with live search and tea type filters.
- Tea detail pages with origin profile and brewing recipe.
- Tasting flight tray with quantity controls and localStorage persistence.
- Brewing guide and journal preview sections.

## 9. Future Features
- Seasonal tasting flight cards.
- Tea pairing notes.
- Harvest calendar by origin.

## 10. Interaction and State
- Storage keys: `leaf-kettle-flight`, `leaf-kettle-favorites`.
- Menu filters update counts live and include an empty state reset.
- Dialogs trap focus and restore focus on close.

## 11. Accessibility and Performance
- Semantic landmarks, skip link, visible focus rings, and live status regions.
- Tea imagery compressed and dimensioned with responsive layouts.
- Axe and Playwright checks required after implementation.

## 12. Technical Constraints
- Static HTML, modular CSS, classic deferred JavaScript through `window.LeafKettleApp`.
- Works from `file://` and the unprivileged nginx container.
- Deploy scripts enforce dynamic 50% host CPU and memory caps.

## 13. Scaffold Status
This repository contains the PRD, themed shell, placeholder routes, Docker config, and lifecycle scripts. Tea data, content, interactions, and tests follow later.

## 14. Implementation Status
All PRD routes, data models, interactions, Three.js item renders, automated Playwright checks, and verification evidence are implemented in v1.
