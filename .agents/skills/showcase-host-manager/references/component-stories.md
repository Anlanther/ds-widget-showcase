# Showcase Component Stories

Read this when adding or updating Storybook stories, fixtures, provider stubs, spies, or story exemptions for components in `apps/showcase`.
Storybook configuration and conventions live in `docs/storybook.md`, `.github/instructions/storybook-instructions.md`, and [ADR 0026](../../../../docs/adr/0026-showcase-component-stories.md).

## Requirement

- Every `@Component` under `apps/showcase/src/app/**` has a colocated `<component>.stories.ts` unless it has a valid entry in `tools/storybook-docs/rules/component-story-exemptions.mjs`.
- Exemption categories are closed: `root-bootstrap` (root or route shells that only wire providers and routing), `route-wrapper` (thin pages over storied components), and `integration-only` (flows that only work against real router, auth, or backend integration).
- Presentational components, cards, dialogs, panels, toolbars, menus, grids, and anything with inputs or outputs testable through fixtures are never exempt.
- Keep exemptions current: stale entries fail `npm run storybook:docs:check`, and exemptions should shrink as components gain storyable UI.

## Story file

- Title: `Showcase/<Feature>/<Component Name>`, for example `Showcase/Apps/App Card` or `Showcase/Workbench/Workspace Sidebar`.
- Meta: `parameters.docs.description.component` with a short description and the `### When to use`, `### When not to use`, `### How to use`, and `### Related` headings.
- Required story exports: `Default` and `MobileViewport`; dialog components (`*-dialog.ts`) also export `Closed` and `Open`.
- Render the real component, bind every input, and cover the meaningful states (loading, error, empty, locked, read-only, collapsed, drawer, disabled, permissions).
- Wire every `output()` to a named `fn()` spy from `apps/showcase/storybook/spies/` through the rendered template props so calls appear in the Actions panel.
- Use `parameters.viewport = { defaultViewport: "mobilePortrait" }` for compact coverage and verify coarse-pointer behavior in the shared catalog.

## Story-only fixtures and providers

- Put story-only helpers under `apps/showcase/storybook/`, outside `src/`, and import them through `@showcase/storybook`.
- Never import `@showcase/storybook` or `@storybook/*` from runtime showcase code; only `*.stories.ts` files may use story-only helpers.
- Fixtures are typed `createMock...()` factories in `apps/showcase/storybook/fixtures/` with deterministic timestamps, aligned with the runtime models and configuration seed shapes.
- Provider stubs are signal-backed objects in `apps/showcase/storybook/providers/` that stand in for injected stores and services and never call HTTP or Module Federation. Reuse `interopFixtureProvider` for interop and `@workspace/storybook` interaction helpers in play functions.
- Apply provider overrides through story-level `applicationConfig` with the full provider set for that story so each variant is explicit.

## Wiring and validation

- `apps/showcase/tsconfig.app.json` excludes `src/**/*.stories.ts`, and `libs/design-system/ui/.storybook` discovers showcase stories through its `main.ts` glob and `tsconfig.json` includes.
- Add new showcase story titles to `tests/storybook/storybook.spec.ts`.
- Validate with:

```sh
npm run storybook:docs:check
npm run test:tools
npx nx run design-system:storybook
npx nx run design-system:build-storybook
npm run test:deploy-storybook
npx nx run-many -t lint,build -p showcase,design-system --skip-nx-cache
npm run docs:check
```
