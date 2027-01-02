# ADR 0026: Showcase Component Stories

## Status

Accepted

## Scope

- `showcase`
- `storybook`

## Context

The shared Storybook catalog in [ADR 0013](./0013-storybook-docs-and-widget-stories.md) covers design system components, widget-kit components, the widget frame, and widget remotes, but showcase components had no stories.
Showcase components mix presentational components with stateful containers that inject host stores and services, so stories need fixture-backed provider stubs and must stay out of the production showcase build.
Teams also need a repeatable rule for components that cannot usefully render in isolation instead of ad hoc omissions.

## Decision

- Colocate `*.stories.ts` files beside showcase components under `apps/showcase/src/app/**`, using the design-system story pattern and the title convention `Showcase/<Feature>/<Component Name>`.
- Exclude `src/**/*.stories.ts` from `apps/showcase/tsconfig.app.json` so story files stay out of the production build, and discover showcase stories through the shared catalog `main.ts` glob and `tsconfig.json` includes.
- Put story-only fixture factories, provider stubs, spies, and play helpers under `apps/showcase/storybook/`, outside `src/`, exposed through the `@showcase/storybook` path alias, and forbid importing them from runtime showcase code.
- Require every non-exempt showcase component story to render the real component, set `parameters.docs.description.component` with the `### When to use`, `### When not to use`, `### How to use`, and `### Related` headings, export `Default` and `MobileViewport`, and additionally export `Closed` and `Open` for dialog components.
- Wire component outputs to `fn()` spies and inject signal-backed store and service stubs through story-level `applicationConfig` so stories never call the backend or Module Federation.
- Govern exemptions per Nx project in `tools/storybook-docs/rules/component-story-exemptions.mjs` with a closed category list (`root-bootstrap`, `route-wrapper`, `integration-only`), a reason, coverage reference, and owning skill. The initial showcase exemptions are `app.ts`, `shell.ts`, and `apps-page.ts`.
- Enforce the rules in `tools/storybook-docs` through `npm run storybook:docs:check` and `npm run test:tools`, and index showcase story titles in `tests/storybook/storybook.spec.ts`.

## Alternatives considered

- **Keep showcase stories under a single `apps/showcase/storybook/` folder** - rejected because colocating stories beside their component matches the design-system pattern and keeps the component discoverable while still separating story-only fixtures outside `src/`.
- **Allow unrestricted story exclusions** - rejected because ad hoc exclusions hide missing coverage; the closed category list and stale-entry failures keep exemptions explicit and reviewable.
- **Let stories use real showcase stores** - rejected because the stores fetch from the backend and would make story rendering dependent on local services and network state.

## Consequences

- Every new showcase component needs a colocated story or an explicit reviewed exemption entry.
- Changing showcase store or service signatures requires updating the story-only provider stubs under `apps/showcase/storybook/providers/`.
- Storybook builds compile showcase stories and story-only fixtures, so Storybook validation covers them, while the production showcase build remains limited to runtime source.
