# Paper Airplane Atlas

An interactive educational atlas for paper airplane folding, aerodynamics intuition, and flight simulation.

## Language

### Catalog & Folding

**Plane**:
A complete paper airplane entry combining its Fold Definition, editorial guide (throw, trim, story), derived Flight Stats, and derived Flight Benchmarks.
_Avoid_: Model, Craft, Aircraft

**Flight Purpose**:
The goal-based category describing how a Plane is meant to fly (`distance`, `glide`, `stunt`, `indoor`).
_Avoid_: Category, Group, Tag

**Sheet**:
The unfolded rectangular paper stock defined by its width and height in millimetres (e.g., A4 portrait or landscape).
_Avoid_: Paper, Canvas

**Fold Definition**:
The ordered sequence of fold operations and opening angles that turns a Sheet into a Plane's Flying Pose.
_Avoid_: Geometry, Blueprint, Recipe

**Flat State**:
The 2D stack of folded polygonal faces produced during or at the end of flat folding before opening into 3D.
_Avoid_: Final, Mesh

**Flying Pose**:
The 3D opened geometry of a finished Plane (nose along `+x`, up along `+y`, right wing along `+z`), used for thumbnails, 3D inspection, Flight Stats, Flight Benchmarks, and Flight Simulation.
_Avoid_: Shape, Final, Pose

**Fold Kit**:
The library of reusable primitive fold operations (such as centre crease, corners to centre, halve, wings, and winglets) shared across Fold Definitions.
_Avoid_: Helpers, Macros

**Parametric Family**:
A generative Fold Definition parameterized by continuous or discrete dimensions (such as Dart family or Rolled-Spar family) used for design exploration and interactive tuning.
_Avoid_: Lab, Generator

**Crease Pattern**:
The printable 1:1 A4 two-sided diagram of all valley and mountain fold lines recorded on the Sheet, annotated with step numbers.
_Avoid_: Template, Printout

### Aerodynamics & Learning

**Flight Stats**:
Geometric and aerodynamic measurements derived directly from a Plane's Flying Pose (wing area, span, length, aspect ratio, centre of gravity, lift centre, and longitudinal mass distribution).
_Avoid_: Metrics, Specs

**Flight Simulation**:
A 6-DoF rigid-body trajectory calculation of a Plane's Flying Pose under given launch conditions, control-surface trim, and paper weight.
_Avoid_: Test flight, Physics run

**Flight Benchmark**:
A standardized build-time Flight Simulation summary (trim-optimized distance, time aloft, cruise speed, and wing loading) derived from a Plane's Flying Pose for cross-Plane comparison and goal-based sorting.
_Avoid_: Rating, Score, Metric

**Lesson**:
One of the structured aerodynamics curriculum articles combining explanation, data-derived figures, animations, interactive widgets, and hands-on experiments.
_Avoid_: Article, Chapter, Course item

**Throwing Guide**:
An illustrated technique card explaining grip and launch mechanics for different Flight Purposes.
_Avoid_: Throw lesson

### Fold Check-in & Passport

**Fold Check-in**:
The daily habit on `/daily/` (`折纸打卡`): the visitor picks a Plane they have not folded yet (search, difficulty filter or `🎲 手气不错`), folds it, and checks in with a photo. Any day with at least one earned Badge counts toward the streak. Day #1 is 2027-01-01.
_Avoid_: Daily challenge, Mission, Task

**Fold Check**:
The on-device photo verification behind a Check-in: MobileCLIP-S0 zero-shot scoring that the photo shows a folded paper airplane (not a flat sheet, other origami, a screen or diagram, or a real/toy aircraft), plus a duplicate-photo guard. It does not identify *which* Plane was folded.
_Avoid_: Verification, AI judge, Recognition

**Badge**:
The per-Plane reward (`徽章`, shown as a red `已折` seal) earned when a Check-in photo passes the Fold Check; its photo is kept locally as the badge picture. Collecting all Badges is the goal.
_Avoid_: Stamp, Achievement, Trophy

**Passport**:
The visitor's local record of Badges (metadata in `localStorage`, photos and image embeddings in IndexedDB) and the `/passport/` page (`飞行护照`) showing the Badge wall, streaks, recent Check-ins and backup/restore.
_Avoid_: Account, Profile, Logbook
