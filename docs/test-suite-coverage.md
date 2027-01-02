# Root Spec Coverage

This document records what each root Playwright spec covers, the contracts it guards and the commands that run it, while layout, suite records, selection and lifecycle rules live in [testing.md](./testing.md).
Every spec below resets the backend through `tests/fixtures/app-fixture.ts`, which calls `POST /api/dev/reset` before each test and restores the seeded app catalog, release fixtures and access rules.
Personas are signed in through `AuthorizePage.signInAs`.

## Suite index

| Suite | Specs | Covers |
| ----- | ----- | ------ |

| Release catalogue and resilience | `tests/release/release-catalogue.spec.ts`, `tests/release/release-resilience.spec.ts` | Immutable assets, promotion, rollback, disable and failed-remote isolation |
| Widget dialogs | `tests/shell/widget-dialogs.spec.ts` | Dialog opening, payloads, resize, maximize, close paths and state pruning |
| Lifecycle console | `tests/widgets/widget-lifecycle.spec.ts` | Inventory, lifecycle status, saved placements and menu grouping |
| Config widgets | `tests/widgets/config-widgets.spec.ts` | Endpoint interop broadcasts, all random grid and chart configs, and idle standalone previews |
| Mobile | `tests/shell/mobile.spec.ts` | Phone portrait and landscape showcase flows |

## Widget release coverage

`tests/release/release-catalogue.spec.ts` covers versioned release assets for the seeded `core-dashboard`; `tests/release/release-resilience.spec.ts` covers disabled-widget placeholders and failed-remote isolation.
Both run with `npm run test:release` and share runtime and flow helpers in `tests/release/release-context.ts`.
They override `runtime-config.json` with `catalogueUrl: "/api/catalogues/development"` and `allowedRemoteOrigins: ["http://localhost:4300"]`.
Coverage includes immutable asset loading, disabled-widget placeholders, failed remote recovery and catalogue revision assertions.

The release resilience spec logs `[pilot-measurement]` lines for catalogue startup request counts used in `configuration/measurements/pilot.json`.
Use stable backend paths and project, release, widget type and placement IDs for release assertions, and `widget-unavailable` for the unavailable placeholder.
Record the project integration suites in `configuration/projects/<project-id>.json` with `integration: true` and include their passed commands in `testEvidence`; the release validation rejects descriptors without the registered integration suites.
Run the release tooling tests, registry checks and release specs with:

```sh
npx nx run releases:check
npx nx run releases:test
npm run test:tools
npm run test:release
```

## Widget dialog coverage

`tests/shell/widget-dialogs.spec.ts` is registered as the `widget-dialogs` suite in [showcase-examples.json](../configuration/projects/showcase-examples.json) and runs with the root config.
It covers opening `chart-demo` from a `grid-demo` cell, payload titles, `host().dialog.context` consumption, ignored action and edit-mode clicks, opening `core-doc-viewer` with validated source context and rejecting overlong context values, pointer and keyboard resize, move-handle dragging and disabled movement, maximize and restore, close confirmation, close button, Escape, backdrop, focus restoration, stacked dialogs, rejected missing, disabled, and invalid payloads, transient widget-state pruning, tab and workspace switches, and workspace channel publish and subscribe behaviour.
The spec adds the `wdialog` test ID scope for host wrapper and content elements while locating dialogs by role and heading, frame actions by accessible name and window frame test IDs, and resize separators by accessible name.

## Lifecycle console coverage

`tests/widgets/widget-lifecycle.spec.ts` opens a seeded workspace so host-side usage is recorded, then opens the Lifecycle tab as an admin.
It verifies the grouped widget inventory, lifecycle status, recorded render count, advisory consolidation signals, domain and capability-group filtering, search filtering, and that the widget picker is grouped by capability group and searches group names.
Widget counts are derived from `configuration/widgets` through `tests/utils/configuration-fixtures.ts`.
The spec uses `lifecycle-*` test IDs and the authenticated `GET /api/widget-lifecycle` report.

## Config widget coverage

`tests/widgets/config-widgets.spec.ts` is registered as the `widgets-config` suite in [showcase-examples.json](../configuration/projects/showcase-examples.json) and runs with the root config.
It opens the seeded `config-demos` workspace with `core-filter`, `config-grid`, and `config-chart`, broadcasts both endpoint URLs from the Config demos buttons, forces each of the five grid and chart configurations through `Math.random`, and verifies that the grid and chart apply the returned definitions, data, features, and chart types with clean console diagnostics.
A second test opens both standalone previews through the local gateway and verifies their idle states before any endpoint message arrives.

## Mobile coverage

`tests/shell/mobile.spec.ts` runs the showcase flows at phone portrait (`390 × 844`) and landscape (`844 × 390`) viewports with touch and mobile emulation.
It uses `data-test` attributes for the compact workspace bar, stacked widget grid, workspace drawer, widget menu, Access and Lifecycle pages, and existing app, auth and dialog elements.
Compact workspace assertions in `tests/shell/workbench-layout.spec.ts` use the `wsgrid-stack` test ID, while desktop Gridster assertions continue to use `wsgrid-gridster` and `wsgrid-item`.
Lifecycle mobile coverage checks the stacked inventory fits the portrait viewport without horizontal overflow and uses touch-sized rows.
Widget dialog mobile coverage verifies the dialog remains a full-width bottom sheet aligned to the viewport bottom, renders no resize separators, move handle or maximize control, keeps the close button at least 44px, and has no horizontal overflow.
