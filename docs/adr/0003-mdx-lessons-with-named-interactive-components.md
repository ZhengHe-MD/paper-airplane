# MDX Lessons with Named Interactive Components

Aerodynamics Lessons are authored as MDX files in an Astro Content Collection, using clean Markdown for prose and referencing animations, live interactive widgets, data-derived SVG figures, and hands-on experiment callouts via reusable components (e.g. `<Anim />`, `<LiveWidget />`, `<DataFigure />`, `<TryIt />`).

## Considered Options

- **Typed TypeScript lesson modules (original HTML style)**: Avoids MDX setup, but forces long-form educational prose into escaped JS strings and mixes editorial writing with SVG drawing code.

## Consequences

- Editorial prose is cleanly separated from simulation/rendering code, making it easy to expand the curriculum or layer i18n later without touching visualization internals.
- Data-derived lesson charts automatically reflect new Planes added to the catalog at build time.
