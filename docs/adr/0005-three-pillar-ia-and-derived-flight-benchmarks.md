# Streamlined Navigation, Flat Benchmark-Sorted Catalog, and Derived Flight Benchmarks

We streamline top-level navigation to four clean tabs (`图谱` `/`, `试飞` `/sim/`, `原理` `/learn/`, `世界纪录` `/records/` — keeping `怎么扔` `/throw/` surfaced contextually inside `/learn/` and Plane pages), unify `/` into a single flat specimen grid controlled by a paper-styled benchmark sorter (`默认排序 / 飞行距离 / 滞空时间 / 飞行速度 / 折叠难度`), remove hand-written subjective `ratings` (`1–5` bars) from Plane entries in favor of build-time derived Flight Benchmarks computed directly from each Plane's Flying Pose, and add an in-place Fold-Along Mode (`一步一步折`) on Plane detail pages.

## Considered Options

- **Top-level nav scope (`3` vs `4` vs `5` tabs)**: Removing `怎么扔` from the top bar avoids duplicating each Plane's own throwing notes while keeping `/throw/` one click away inside `/learn/` and every Plane's `怎么扔` header. Keeping `世界纪录` as a top-level tab gives visitors direct access without crowding the catalog toolbar.
- **Purpose-grouped homepage with dual filter/sort bars vs. single flat grid with paper-styled sorter**: Grouping `/` by Flight Purpose (`远距离`, `长滞空`, …) alongside benchmark sorting (`飞行距离`, `滞空时间`) created two overlapping navigation rows. Replacing both with one flat specimen grid and a borderless paper-styled `排序` menu removes the redundancy while keeping all 20 Planes scannable at once.
- **Keep subjective 1–5 `ratings` vs. pure geometric Flight Stats vs. build-time Flight Benchmarks**:
  - Subjective `ratings` duplicate Flight Purpose and drift from actual aerodynamics.
  - Pure geometric metrics (aspect ratio, wing loading) alone do not directly answer a reader's practical questions (*"which flies farthest / stays up longest / flies fastest?"*).
  - Build-time trim-optimized Flight Benchmarks (hard distance throw, high loft throw, derived trim speed & wing loading) answer those questions reproducibly from the same physics engine as `/sim/`, and link straight into `/sim/` with the matching throw preset.
- **Flat-plate simulation caveats (`tube` and record holders)**: The flat-plate aerodynamic model cannot accurately model ring wings (`tube`), and simulated metres under standardized launches differ from real-world Guinness throws (e.g. *Suzanne*). Therefore simulated figures are always explicitly labeled `模拟`, `tube` is marked `环翼` and excluded from flat-plate distance/speed rankings, and real-world `纪录` marks remain visible on record-holding Planes.
- **Full-screen Fold-Along modal vs. in-place mode switch**: Switching in place (`全部步骤 | 一步一步折`) right above the folding steps reuses the live 3D WebGL viewer without modal chrome or context re-initialization flicker while giving desktop and mobile folders a distraction-free single-step flow.

## Consequences

- `ratings` is deleted from the Plane frontmatter schema and all 20 Plane Markdown files, ensuring every performance figure shown on the site is derived from geometry and physics rather than hand-scored.
- `/sim/` must support URL query parameters (`plane`, `preset`, `v`, `theta`, `elev`) so Plane detail pages and Lessons can deep-link into exact flight scenarios.
- Reverse `Plane → Lesson` links are computed automatically at build time from existing Lesson `related` lists with no duplicated frontmatter.
