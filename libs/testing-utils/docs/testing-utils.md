# testing-utils

`@testing-utils/testing-utils` owns the generic mock widget seed helpers shared by showcase.
Mock fixtures live under [mock-data](../src/lib/mock-data/) as opaque payloads that simulate host-supplied seed state without importing widget state types.
Fixtures are non-persisted fallback seeds used only when no valid persisted widget state exists; persisted state always takes precedence.
Each widget owns its state interface and default state, so mock fixtures can change independently of widget projects.
`WIDGET_MOCK_STATES` in `widget-state.mock.ts` registers the `core-filter` widget fixture from [core-filter.mock.ts](../src/lib/mock-data/core-filter.mock.ts), which seeds country and rating filters when a seeded workspace places a `core-filter` widget and no saved filter state exists; other widget types fall back to their own defaults.

## Public API

- `resolveWidgetMockState(type, preset)` resolves a widget type and preset to its mock payload, falling back to the `default` preset and returning `undefined` when no fixture matches.
- `createMockWidgetStates(tabs)` walks workspace tab sources and builds `WidgetStateSeed` entries for every configured widget instance that has a matching fixture, using its seed `uuid` as `widgetId`.

## Showcase usage

The shell does not call `createMockWidgetStates()` at startup; app tabs derive from catalog cards and widgets resolve persisted widget state before falling back to their own defaults.
Hosts and tests can still use `createMockWidgetStates(tabs)` with `SharedStateService.seedWidgetStates()` to supply non-persisted fallback seeds.
Each widget seed provides `uuid`, widget `type`, and an optional `preset`, where `preset` selects the mock data variant for that instance.
When no fixture matches, the widget falls back to its own default state.

## Widget-local Playwright helpers

Widget-local Playwright suites import shared preview support from `@testing-utils/testing-utils` so preview loading, diagnostics collection, and readiness waits stay consistent across widgets.
The module imports Playwright types only, so the published package keeps no runtime Playwright dependency and declares `@playwright/test` as an optional peer.

- `widgetPreviewPath(container)` returns `/widgets/<container>/` for the standalone preview through the local widget gateway.
- `collectPageDiagnostics(page)` collects console errors, console warnings, and page errors emitted during a test.
- `waitForVisible(locator, timeout?)` waits for the first matching locator to become visible.
- `openWidgetPreview(page, { container, rootTestId, ready? })` navigates to the standalone preview, waits for the widget root test ID, and optionally waits for a widget-specific readiness locator such as loaded mock data.

```ts
import {
    collectPageDiagnostics,
    openWidgetPreview,
} from "@testing-utils/testing-utils";

const diagnostics = collectPageDiagnostics(page);
await openWidgetPreview(page, {
    container: "widgets_core_grid",
    rootTestId: "core-grid-root",
    ready: page.locator(".ag-row").first(),
});
```

Keep widget-specific data, readiness locators, DOM locators, and assertions in the widget's local `tests/` helper and spec.
The shared helper covers only cross-widget preview setup; widget-specific mock data and behaviour stay with the widget.
Changes under `libs/testing-utils/` select every widget-local e2e target through the test plan, so rerun affected widget suites when changing this module.

## Validation

```sh
npx nx run-many -t lint -p testing-utils --skip-nx-cache
npx nx run-many -t build -p testing-utils --skip-nx-cache
```
