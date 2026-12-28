# 220-Plane Global Museum Expansion and Exact Isometric Polygonal Ring-Wing Curling

To establish **纸飞机博物馆 (Paper Airplane Museum)** as the largest active single-sheet paper airplane database globally (**220 distinct, mathematically folded Planes**), we expanded the catalog by 100 additional real-world designs across Red Bull Paper Wings champions, Ken Blackburn's 1994 Guinness World Record glider, master origami traditions (Toda, LaFosse, Japanese traditional), world aviation history, ornithological thermal gliders, differential-aileron/stunt planes, polygonal ring wings, and 11 global sheet formats (A4, A3, A5, A6, JIS B5, Square 21 cm, 15 cm Kami, US Letter, US Legal, 4×4 in Sticky Note, and Banknote proportions).

## Key Engineering Refinements

1. **Exact isometric polygonal prism curling (`FoldKit.curl` with `sides >= 3`)**: Replaced the angle-based radial scaling approximation with exact arc-length clipping at polygon corner coordinates `cx + (m ± 0.5) * (C / sides)` and exact tangent-circle inradius `inR = (sideLen / 2) / tan(k * π / sides)`. Every face stays strictly flat and isometric across `k ∈ [0, 1]`, yielding 100% paper-area conservation for sharp-cornered 3-, 4-, 6-, and 8-sided ring wings (`triring`, `squarering`, `hexring`, `octaring`).
2. **Dynamic metadata counts**: `BaseLayout.astro` and `sim.astro` derive the catalog count from `PLANE_ORDER.length` so metadata never drifts as new specimens are added.
3. **11 Linked Guinness World Records**: Added `blackburn94` (1994 · 18.8 s) to `/records/` alongside the existing 10 linked record-holding Planes.
4. **Expanded automated quality gates**: Every single one of the 220 Planes is verified by Vitest for valid non-NaN SVG diagrams, winglet angle/depth/protrusion geometry, 3D left-right symmetry, paper-area conservation, longitudinal static stability (`CG < LC`), deterministic 6-DoF flight simulation, 2-page 1:1 Crease Pattern PDF generation, and dual-`BASE_PATH` static builds.
