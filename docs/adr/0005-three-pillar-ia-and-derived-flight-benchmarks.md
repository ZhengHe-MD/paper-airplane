# Three-Pillar Information Architecture and Build-Time Derived Flight Benchmarks

We consolidate top-level navigation into three core pillars (`图谱` `/`, `试飞` `/sim/`, `原理` `/learn/`), remove hand-written subjective `ratings` (`1–5` bars) from Plane entries in favor of build-time derived Flight Benchmarks computed directly from each Plane's Flying Pose, and add an in-place Fold-Along Mode (`一步一步折`) on Plane detail pages.

## Considered Options

- **Keep 5 top-level nav links (`图谱 / 试飞 / 原理 / 纪录 / 怎么扔`)**: Treats thin reference pages (`纪录` with 2 short ladders, `怎么扔` with 5 cards) as peers to the 20-Plane catalog, 6-DoF simulator, and 11-lesson curriculum. Keeping `/throw/` and `/records/` as clean bookmarkable pages surfaced contextually (inside `/learn/`, Plane `怎么扔` sections, and the `/` toolbar / record-holder marks) preserves deep links while keeping primary navigation focused.
- **Keep subjective 1–5 `ratings` vs. pure geometric Flight Stats vs. build-time Flight Benchmarks**:
  - Subjective `ratings` duplicate Flight Purpose and drift from actual aerodynamics.
  - Pure geometric metrics (aspect ratio, wing loading) alone do not directly answer a reader's practical questions (*"which flies farthest / stays up longest / flies fastest?"*).
  - Build-time trim-optimized Flight Benchmarks (hard distance throw, high loft throw, derived trim speed & wing loading) answer those questions reproducibly from the same physics engine as `/sim/`, and link straight into `/sim/` with the matching throw preset.
- **Flat-plate simulation caveats (`tube` and record holders)**: The flat-plate aerodynamic model cannot accurately model ring wings (`tube`), and simulated metres under standardized launches differ from real-world Guinness throws (e.g. *Suzanne*). Therefore simulated figures are always explicitly labeled `模拟`, `tube` is marked `环翼` and excluded from flat-plate distance/speed rankings, and real-world `纪录` marks remain visible on record-holding Planes.
- **Full-screen Fold-Along modal vs. in-place mode switch**: Switching in place (`全部步骤 | 一步一步折`) right above the folding steps reuses the live 3D WebGL viewer without modal chrome or context re-initialization flicker while giving desktop and mobile folders a distraction-free single-step flow.

## Consequences

- `ratings` is deleted from the Plane frontmatter schema and all 20 Plane Markdown files, ensuring every performance figure shown on the site is derived from geometry and physics rather than hand-scored.
- `/sim/` must support URL query parameters (`plane`, `preset`, `v`, `theta`, `elev`) so `/` benchmarks, Plane detail pages, and Lessons can deep-link into exact flight scenarios.
- Reverse `Plane → Lesson` links are computed automatically at build time from existing Lesson `related` lists with no duplicated frontmatter.
