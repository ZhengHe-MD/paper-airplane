# Co-located Plane Authoring with Build-Time Derived Flight Stats

Each Plane lives in its own self-contained directory containing a typed TypeScript `geometry.ts` (its Fold Definition using the Fold Kit or a Parametric Family) and a Zod-validated `index.md` (structured metadata in YAML frontmatter plus narrative prose in Markdown). Flight Stats are computed live in-memory at build and test time from the Flying Pose—with no committed generated stats file—and verified by the test suite.

## Considered Options

- **Split global `GEO` and `TEXT` monoliths (original HTML)**: Adding or editing a Plane required touching multiple distant files plus manually regenerating `STATS`.
- **Pure JSON/YAML fold DSL**: Simpler for basic darts, but breaks down on layer-filtered folds (`only`/`under`), custom 3D openings (such as curling the Tube plane), and Parametric Families.

## Consequences

- Adding a new Plane is a single-folder contribution with immediate TypeScript checking, Zod schema validation, and automated fold/pose tests.
- Flight Stats never drift out of sync with a Plane's Fold Definition.
