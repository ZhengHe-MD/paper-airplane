# Astro Static Site with Pure TypeScript Engines and Preact Islands

We will build the Paper Airplane Atlas as an Astro static site with clean multi-page routes (`/`, `/planes/<id>/`, `/learn/<id>/`, `/sim/`, `/records/`, `/throw/`), using Preact islands (`@astrojs/preact`) for stateful interactive UI panels while keeping all core engines (`fold`, `diagram`, `viewer3d`, `aero`, `crease-pattern`, `flight`) as pure, framework-agnostic TypeScript modules.

## Considered Options

- **Vite + TypeScript SPA**: Leaner 1:1 port of the original hash-routed HTML, but gives up per-plane/per-lesson static HTML routes, SEO, and Astro's MDX content pipeline.
- **Zero-build vanilla ES modules**: No bundler, but lacks TypeScript type checking, MDX authoring, and bundled dependencies.
- **Vanilla TS islands vs Preact islands**: Pure vanilla DOM wiring is brittle for multi-control panels (Flight Simulator controls, comparison table, and future Fold-Along Mode / Fold & Trim Lab); Preact adds ~4 KB while keeping engines 100% decoupled from UI frameworks.

## Consequences

- Every engine runs cleanly in both Node (for build-time Flight Stats, SVG rendering, and Vitest geometry/physics tests) and the browser.
- Internal links and assets must respect an env-driven `BASE_PATH` so the site deploys identically to GitHub Pages (`/paper-airplane/`) and root-domain static hosts (`/`).
