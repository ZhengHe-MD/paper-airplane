# Global 120-Plane Gallery, Printed-Manual Search & Filter, and Lazy Per-Plane Geometry Loading

To expand the Paper Airplane Atlas from 20 to **120 distinct, mathematically folded Planes** — covering Guinness World Record legends, Japanese origami classics, thermal gliders, modern jets, warbirds, aerobatic stunt planes, flying wings, ring wings, and multiple international sheet formats (A4, Square, A5, A6, US Letter) — while keeping the site fast and faithful to ADR-0004's printed origami-manual aesthetic, we introduce three architectural refinements:

1. **Lazy per-Plane client geometry loading (`src/planes/lazy.ts`)**: `/planes/[id]/` pages load only their own `geometry.ts` chunk on demand via Vite's lazy `import.meta.glob`, keeping per-page client JS flat (~2 KB per plane) instead of bundling all 120 Fold Definitions and Markdown stories into every detail page.
2. **Book-index catalog toolbar (`CatalogToolbar.tsx`)**: With 120 specimens, the flat specimen grid gains minimal ink-underlined Flight Purpose tabs (`全部 / 远距离 / 长滞空 / 特技 / 室内慢飞 · 奇型`), a dashed-underline live search input (`搜索机名…`), and a live monospace specimen counter alongside the existing benchmark `排序` menu — all URL-synced (`?purpose=&q=&sort=`) with zero pill badges or drop shadows.
3. **Generalised ring-wing handling & scale-safe Lesson figures**: Lesson charts and benchmark logic check `plane.ringWing` instead of hardcoding `plane.id !== 'tube'`, and bar charts in Lessons sample a representative 20-plane cross-section while dynamic prose statistics summarize all winged Planes across the entire 120-Plane catalog.

## Consequences

- Every Plane in the 120-Plane catalog is automatically validated for valid step SVG rendering, 2-page 1:1 Crease Pattern PDF export, paper-area conservation, longitudinal static stability (`CG < LC` for all winged Planes), and deterministic 6-DoF Flight Simulation.
- World Record ladders (`/records/`) link directly to 10 record-holding Planes across distance and time-aloft history.
