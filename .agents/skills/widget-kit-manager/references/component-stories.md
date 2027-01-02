# Component Stories

Read this when adding or changing stories for a shared component under `libs/widget-kit`.

## Coverage and location

- Every publicly exported Angular component from `libs/widget-kit/<domain>/src/index.ts` has a colocated `<component-file>.stories.ts` beside its component source file.
- A source file that exports multiple components, such as `libs/widget-kit/grid/src/lib/cells/status-cell.ts`, uses one story file covering every exported component in that file.
- Keep story files out of component runtime imports and out of the package entry point.
- Add `*.stories.ts` to the package `tsconfig.lib.json` exclude list so library builds do not compile stories.
- Shared fixtures, spies, providers, play helpers, and harnesses that more than one story uses live under `libs/widget-kit/<domain>/storybook/` outside `src`.
  Split mocks by concept under `storybook/mocks/` and import them through `storybook/mocks/index.ts`.
  Keep story-only Angular harnesses under `storybook/harnesses/`.
- Inline fixtures in a single story file are acceptable and preferred for simple presentational components.

## Story contract

- Use `Widget Kit/<Domain>/<Component>` titles, for example `Widget Kit/Chat/Message List` or `Widget Kit/Grid/Status Cell`.
- Render the real component directly with `moduleMetadata` and a story `render` function, using a story-only harness under `storybook/harnesses/` only where framework integration requires it.
- Set `parameters.docs.description.component` with a short description followed by `### When to use`, `### When not to use`, `### How to use`, and `### Related`; `npm run storybook:docs:check` enforces these headings.
- Leave `size` out of default args when a component exposes a `size` input, matching the design-system `inherit` mapped to `undefined` pattern.
- Wire every output and handler to an `fn()` Actions spy from `storybook/test` with a descriptive `mockName`.
- Cover the default state, meaningful input variants, applicable loading, empty, error, streaming, interrupted, or failure states, edge cases, and a mobile viewport story when compact or touch behavior exists.
- Use a constrained-height wrapper for components with internal scrolling, such as `wk-message-list`.
- Use fixed ISO timestamps so date formatting through `DateService` is deterministic.
- Do not use `WidgetStoryHost`, widget frame helpers, widget metadata, `buildWidgetStoryDocs`, or widget docs inventories; those belong to widget remotes under `apps/widgets`.
- Do not import `@storybook/*` or `@workspace/storybook` from widget-kit runtime code under `src/`.
- Do not install `@storybook/addon-actions` or use Compodoc.

## Package-specific guidance

- `@widget-kit/chat`: cover attachments, conversations, date dividers, markdown, message actions, message lists, scroll-to-bottom controls, and source lists with their empty, streaming, error, interrupted, and mobile states.
- `@widget-kit/chart`: follow `chart-manager` and `libs/widget-kit/chart/docs/charts.md`; cover a representative chart, loading, no-data, mobile viewport, and the `chartInstance` Actions spy; verify theme, color scheme, density, and credits with no Highcharts console errors or warnings.
- `@widget-kit/grid`: follow `ag-dev`; render cell renderers and overlays through a story-only AG Grid harness under `storybook/harnesses/` with only the required AG Grid modules, wire `GridActionContext.onCellAction` to an Actions spy, cover status and boolean values, action clicks, plain and structured tooltips, tooltip error locations, and loading, no-rows, and no-matching-rows overlays, and treat AG Grid console errors and warnings as failures.

## Validation

Run:

```sh
npm run storybook:docs:check
npm run test:tools
npm run docs:check
npm run lint:styles
npx nx run-many -t lint -p widget-kit-<domain>,design-system --skip-nx-cache
npx nx run-many -t build -p widget-kit-<domain>,design-system --skip-nx-cache
npx nx run design-system:build-storybook
npm run test:deploy-storybook
```

Verify the story canvas, Docs page headings, controls, Actions spies, mobile viewport behavior, theme, light and dark color scheme, and size toolbar settings, with no page or console errors.
