# Printed Origami-Manual Aesthetic, Light-Only Palette, and Minimal Editorial Copy

We style the Paper Airplane Atlas as a single-theme light printed origami manual (`折纸书` — warm ivory fiber paper, flat hairline-divided specimen plates, valley-blue dashed and mountain-red dash-dot fold rules, zero drop shadows, pill badges, or airmail chrome) and apply a strict "show, don't narrate" editorial bar across all pages: the homepage is solely the browsable Plane catalog, Lessons live under a dedicated `/learn/` index, the folding legend appears inline inside each Plane's folding steps rather than upfront, and redundant copy (`lede`, `pros`, `cons`, `designer`, `lab`, `one`, section intro paragraphs, and footer boilerplate) is pruned from both UI and Plane data.

## Considered Options

- **Dual light/dark theme with manual toggle**: Useful for generic reading apps, but paper-folding diagrams rely on white-front / kraft-back sheet contrast and ink-on-paper legibility; dark mode adds CSS and 3D viewer complexity while fighting the physical paper metaphor.
- **Three homepage paper aesthetics prototyped on branch `prototype/paper-aesthetic` (`7a1f6fc`)**:
  - *Option A (`折纸书`)* — Warm textured ivory paper, valley/mountain fold rules, flat hairline specimen book plates (selected).
  - *Option B (`折页卡片`)* — Desk surface, thin airmail stripe, folder tabs, kraft dog-ear folded cards (rejected as more decorative/card-heavy).
  - *Option C (`白纸图录`)* — Bright white A4 drafting sheet with crop marks and left-margin index (rejected in favor of Option A's warmer book feel).
- **All-in-one scrolling homepage vs. catalog-only homepage + `/learn/` index**: Duplicating World Records, Throwing Guides, Simulator teasers, and 11 Lessons inline on `/` buried the catalog and repeated standalone pages.
- **Removing subjective 4-bar `ratings` everywhere vs. keeping them on `/planes/[id]/` for now**: Removing the 4×5 bar matrix from homepage cards eliminates visual noise, while retaining `ratings` in the Plane detail sidebar temporarily preserves quick-glance flight intuition (distance, time aloft, stability, durability) until a future restructure replaces subjective ratings with derived Flight Stats or goal-based recommendations (e.g., finding the farthest, longest-aloft, or fastest Plane).

## Consequences

- Future contributions must keep the site strictly light-only and Chinese-primary (foreign original Plane names appear only on `/planes/<id>/`), without re-introducing dark mode, hero marketing copy, or card metadata bloat.
- The Plane frontmatter schema (`src/planes/schema.ts`) stays tight (`name`, `en`, `jp?`, `alias?`, `purpose`, `difficulty`, `ratings`, `paper?`, `record?`, `needs?`, `finish?`, `throw`, `trim?` + Markdown body for `story`).
- Replacing subjective `ratings` with build-time derived Flight Stats / benchmark metrics (distance, time aloft, speed, wing loading) plus a quiet catalog quick-pick/sort remains an explicit follow-up for the site restructuring phase.
