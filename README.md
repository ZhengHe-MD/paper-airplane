# 纸飞机图谱 · Paper Airplane Atlas

An interactive static educational atlas for paper airplane folding, aerodynamics intuition, and 6-DoF flight simulation.

## Features

- **20 Planes** — flat printed-manual catalog with build-time derived Flight Benchmark sorting (distance, time aloft, cruise speed, difficulty), origami-book SVG step diagrams, in-place Fold-Along Mode (`一步一步折`), interactive Three.js 3D folding animations, and 1:1 A4 two-sided printable Crease Pattern PDFs.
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
```

## Extending the Atlas

- **Add a new Plane**: Create `src/planes/<id>/geometry.ts` (using `FoldKit` or a `ParametricFamily`) and `src/planes/<id>/index.md` (with Zod-validated YAML frontmatter and Markdown story). Flight Stats and Flight Benchmarks are computed automatically from the Flying Pose at build and test time.
- **Add a new Lesson**: Create an `.mdx` file in `src/content/lessons/` referencing reusable `<LessonFigure />`, `<LessonAnim />`, `<LessonLive />`, `<LessonStat />`, and `<TryIt />` components.

See [CONTEXT.md](./CONTEXT.md) for the domain glossary and [docs/adr/](./docs/adr/) for architectural decision records.
