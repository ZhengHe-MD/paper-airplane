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
