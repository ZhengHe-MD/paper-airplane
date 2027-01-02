# 纸飞机博物馆 · Paper Airplane Museum

An interactive static educational atlas for paper airplane folding, aerodynamics intuition, and 6-DoF flight simulation.

## Features

- **220 Planes** — the world's largest active single-sheet paper airplane museum, combining interactive 3D folding, 2D vector diagrams, 1:1 printable crease patterns, and 6-DoF aerodynamic flight simulation across Guinness World Record legends, Red Bull Paper Wings champions, master origami designers, Japanese traditional classics, world aviation icons, ornithological thermal soarers, aerobatic stunt planes, polygonal ring wings (circular, conical, 3/4/6/8-sided prisms), and international sheet formats (A4, A3, A5, A6, JIS B5, Square, 15 cm Kami, US Letter, US Legal, Sticky Note, Banknote). Includes live search, Flight Purpose filtering, build-time derived Flight Benchmark sorting (distance, time aloft, cruise speed, difficulty), and in-place Fold-Along Mode (`一步一步折`).
- **Fold Check-in** (`/daily/`, `折纸打卡`) — pick a Plane you haven't folded (search, difficulty, or `🎲 手气不错`), fold it, and check in with a photo. An on-device MobileCLIP-S0 model (served from the site, ~23 MB, photo never uploaded) confirms it is a folded paper airplane and awards that Plane's badge; daily streaks and a share card keep you coming back.
- **Flight Passport** (`/passport/`, `飞行护照`) — the badge wall of all Planes filled with your own photos, streaks, recent check-ins, and local backup/restore.
- **6-DoF Flight Simulator** (`/sim/`) — panel-strip aerodynamics with RK4 integration, static trim solver, launch presets, deep-linkable URL parameters, live 3D force visualization, flight diagnosis, and an all-Planes comparison bench.
- **11 Aerodynamics Lessons** (`/learn/`, `/learn/01/`–`/learn/11/`) — MDX articles with 15 potential-flow / physics canvas animations, 3 interactive live widgets, SVG charts derived directly from the real folded Plane geometries, and automatic cross-links to featured Planes.
- **World Records & Throwing Guides** (`/records/`, `/throw/`).

## Development

```bash
npm install
npm run dev        # Start local Astro dev server
npm run typecheck  # Run astro check + tsc --noEmit
npm test           # Run Vitest engine, catalog parity, and static build tests
npm run build      # Build static site to dist/ (supports BASE_PATH=/paper-airplane/)
npm run design     # Search Parametric Families with the Aero engine
npm run fold-check:labels  # Re-embed fold-check prompts after editing src/lib/fold-check/prompts.ts
```

## Extending the Atlas

- **Add a new Plane**: Create `src/planes/<id>/geometry.ts` (using `FoldKit` or a `ParametricFamily`) and `src/planes/<id>/index.md` (with Zod-validated YAML frontmatter and Markdown story). Flight Stats and Flight Benchmarks are computed automatically from the Flying Pose at build and test time.
- **Add a new Lesson**: Create an `.mdx` file in `src/content/lessons/` referencing reusable `<LessonFigure />`, `<LessonAnim />`, `<LessonLive />`, `<LessonStat />`, and `<TryIt />` components.

See [CONTEXT.md](./CONTEXT.md) for the domain glossary and [docs/adr/](./docs/adr/) for architectural decision records.
