# Root Spec Coverage

This document records what each root Playwright spec covers, the contracts it guards and the commands that run it, while layout, suite records, selection and lifecycle rules live in [testing.md](./testing.md).
Every spec below resets the backend through `tests/fixtures/app-fixture.ts`, which calls `POST /api/dev/reset` before each test and restores the seeded app catalog, shared compositions, composition publications, release fixtures and access rules.
Personas are signed in through `AuthorizePage.signInAs`.

## Suite index

| Suite                            | Specs                                                                                 | Covers                                                                            |
| -------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Research workspace pilot         | `tests/compositions/research-workspace.spec.ts`                                       | Cross-domain selection, composition revisions, viewer access and shared kit reuse |
| Composition authoring            | `tests/compositions/composition-authoring.spec.ts`                                    | Authoring, publication, export/import and disabled-widget rejection               |
| Workflow expansion               | `tests/compositions/workflow-expansion.spec.ts`                                       | Seeded workflow apps and the maintainer boundary                                  |
| Trading execution                | `tests/examples/trading-execution.spec.ts`                                            | Seeded `Trading Execution` app over order-service fixtures                        |
| Release catalogue and resilience | `tests/release/release-catalogue.spec.ts`, `tests/release/release-resilience.spec.ts` | Immutable assets, promotion, rollback, disable and failed-remote isolation        |
| Widget dialogs                   | `tests/shell/widget-dialogs.spec.ts`                                                  | Dialog opening, payloads, resize, maximize, close paths and state pruning         |
| Lifecycle console                | `tests/widgets/widget-lifecycle.spec.ts`                                              | Inventory, lifecycle status, composition reach and menu grouping                  |
| Mobile                           | `tests/shell/mobile.spec.ts`                                                          | Phone portrait and landscape showcase flows                                       |

## Research workspace pilot coverage

`tests/compositions/research-workspace.spec.ts` is the `integration` suite for the cross-domain research pilot.

- `analyst` opens the private Portfolio Desk app and then Research Workspace, selects `instrument-001` in Security Search, and asserts that Credit Ratings resolves `AA-` and Portfolio Exposure resolves `2.4%` while the Portfolio Desk placement keeps its no-selection state.
- `admin` reads `GET /api/compositions/research-workspace`, gets `409` for a stale `expectedRevision`, succeeds with the current revision, and gets `400` for a composition referencing an unknown widget type.
- `viewer` is denied the hidden `builtin:portfolio-desk` app, gets a locked read-only `app:builtin:research-workspace:research` workspace that renders neither `credit-ratings` nor `portfolio-exposure`, and gets `403` when attempting to write a composition.

The spec also verifies cross-domain shared component reuse through `WkInstrumentPanel` in `@widget-kit/instrument`, without widget-to-widget imports or host changes.
Run these checks:

```sh
npx nx run projects:check
npx nx run releases:check
npx nx run local-backend:test
npx nx run interop:check-docs
npx nx run ports:check
npm run test:tools
npm run test:visual -- tests/compositions/research-workspace.spec.ts tests/compositions/composition-authoring.spec.ts tests/interop/interop.spec.ts tests/shell/workbench-layout.spec.ts tests/widgets/widget-state.spec.ts
```

## Composition authoring coverage

`tests/compositions/composition-authoring.spec.ts` covers workflow maintainer authoring and promotion through the `Compositions` tab and local backend APIs.

- `analyst` opens the `Research Task Routing` composition, adds a cross-domain `portfolio-exposure` widget to the `Routing` workspace, saves revision `2`, publishes publication `2` to `development`, and receives `403` when attempting to promote the `portfolio-exposure` widget release pointer without its release approver team.
- The same test exports the versioned `composition-export` document through the UI, imports the unchanged document through the UI, sees an idempotent unchanged import at revision `2`, and receives `409` for a stale API import with expected revision `1`.
- `admin` disables `portfolio-exposure` in `development`, sees the publication request for `client-reporting` fail with `400`, an unavailable error and matching `details` while the publication revision stays at `1`, and sees an invalid widget reference rejected before any composition write.
- `viewer` searches the deployed catalogue and receives neither `credit-ratings` nor `portfolio-exposure`, while `publishes=research.instrument-selected.v1` returns only `security-search`; a viewer composition write returns `403`.

The composition authoring page also has portrait mobile coverage in `tests/shell/mobile.spec.ts`, and `tests/interop/interop.spec.ts` verifies workspace-scoped private channels and app-wide shared colour routing through the UI.
The spec logs a `[pilot-measurement] timeToComposeWorkspaceMs` observation used for the reviewed pilot record in `configuration/measurements/pilot.json`.
Run these checks:

```sh
npx nx run projects:check
npx nx run local-backend:test
npx nx run projects:test
npm run test:tools
npm run test:visual -- tests/compositions/composition-authoring.spec.ts tests/compositions/workflow-expansion.spec.ts tests/compositions/research-workspace.spec.ts tests/interop/interop.spec.ts tests/shell/mobile.spec.ts
```

## Workflow expansion coverage

`tests/compositions/workflow-expansion.spec.ts` covers workflow onboarding and the workflow maintainer boundary.

- `analyst` sees all seeded workflow apps, opens `Operational Risk`, selects an instrument in the oversight workspace and verifies Credit Ratings and Portfolio Exposure update, then switches to the incidents workspace and verifies the core filter, grid and chart render.
- `analyst` is a workflow maintainer for `operational-risk` and `analytics-workbench` through `GET /api/projects`, authors `operational-risk` in the `Compositions` page, saves revision `2`, publishes publication `2` to development, and verifies all seeded workflow compositions appear in the published composition list without gaining widget release rights.

The launch-gate and pilot-measurement records are validated by `npx nx run projects:check` and their tooling tests `tools/projects/launch/launch-gates.test.mjs` and `tools/projects/pilot-measurements.test.mjs`, not by a separate browser workflow.

## Trading execution example coverage

`tests/examples/trading-execution.spec.ts` is the integration suite registered by the `order-execution` project under `trading-execution`.
It opens the seeded `Trading Execution` app as `admin`, verifies the `order-blotter` widget loads without a host change, and checks the summary and stable order row test IDs against the `@order-service/order-service` fixtures.
Run it with:

```sh
npx nx run projects:check
npx nx run ports:check
npm run test:visual -- tests/examples/trading-execution.spec.ts
```

## Widget release coverage

`tests/release/release-catalogue.spec.ts` covers versioned release assets, per-project promotion and rollback, and viewer catalogue filtering; `tests/release/release-resilience.spec.ts` covers disabled-widget placeholders and failed-remote isolation.
Both run with `npm run test:release` and share runtime and flow helpers in `tests/release/release-context.ts`.
They override `runtime-config.json` with `catalogueUrl: "/api/catalogues/development"` and `allowedRemoteOrigins: ["http://localhost:4300"]`.
Coverage includes:

- `analyst` loads the combined Research Workspace from `http://localhost:4300/releases/widgets/<project>/<widget>/<version>/remoteEntry.js` assets, selects `instrument-001`, and sees Credit Ratings and Portfolio Exposure resolve without widget dev servers or a host rebuild.
- Promoting `issuer-research` from `1.2.0` to `1.3.0` advances its pointer revision and catalogue revision while the `portfolio-exposure` pointer stays at revision `1` (`1.1.0`); stale revisions return `409`, an `analyst` write to another project's pointer returns `403`, and rollback restores only the promoted project before the research flow runs again.
- `viewer` receives a catalogue snapshot without `credit-ratings` or `portfolio-exposure` while keeping `security-search`.
- `admin` disables and restores `security-search` with a reason and expected catalogue revision, observes the `widget-unavailable` placeholder with the recorded reason while saved placement IDs stay unchanged, and sees `disable` and `restore` entries in `GET /api/releases/audit`.
- `analyst` opens the Research Workspace while the `credit-ratings` remote returns `503`: the widget shows `widget-loading-error` with `widget-retry`, Security Search and Portfolio Exposure still update the selected instrument, the unrelated `Operational Risk` incidents workspace loads its core widgets, only the three used research remotes and one catalogue snapshot are requested, and retry recovers Credit Ratings after the failure clears.

The release specs log `[pilot-measurement]` lines for `releaseLeadTimeMs`, `rollbackTimeMs` and catalogue startup request counts used in `configuration/measurements/pilot.json`.
Use stable backend paths and project, release, widget type and placement IDs for release and rollback assertions, and `widget-unavailable` for the unavailable placeholder.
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
It covers opening `core-chart` from a `core-grid` cell, payload titles, `host().dialog.context` consumption, ignored action and edit-mode clicks, opening `core-doc-viewer` with validated source context and rejecting overlong context values, pointer and keyboard resize, move-handle dragging and disabled movement, maximize and restore, close confirmation, close button, Escape, backdrop, focus restoration, stacked dialogs, rejected missing, disabled, hidden and invalid payloads, locked read-only targets, transient widget-state pruning, tab and workspace switches, and workspace channel publish and subscribe behaviour.
The spec adds the `wdialog` test ID scope for host wrapper and content elements while locating dialogs by role and heading, frame actions by accessible name and window frame test IDs, and resize separators by accessible name.

## Lifecycle console coverage

`tests/widgets/widget-lifecycle.spec.ts` opens the Research Workspace so host-side usage is recorded, then opens the Lifecycle tab as `analyst`.
It verifies the grouped widget inventory, lifecycle status, composition reach, recorded render count, advisory consolidation signals, domain and capability-group filtering, search filtering, and that the widget picker is grouped by capability group and searches group names.
Widget counts and composition placement expectations are derived from `configuration/widgets` and `configuration/apps/*/composition.json` through `tests/utils/configuration-fixtures.ts`.
The spec uses `lifecycle-*` test IDs and the authenticated `GET /api/widget-lifecycle` report.

## Mobile coverage

`tests/shell/mobile.spec.ts` runs the showcase flows at phone portrait (`390 × 844`) and landscape (`844 × 390`) viewports with touch and mobile emulation.
It uses `data-test` attributes for the compact workspace bar, stacked widget grid, workspace drawer, widget menu, the composition authoring page and editor controls, and existing app, auth and dialog elements.
Compact workspace assertions in `tests/shell/workbench-layout.spec.ts` use the `wsgrid-stack` test ID, while desktop Gridster assertions continue to use `wsgrid-gridster` and `wsgrid-item`.
Composition authoring mobile coverage checks the page and editor fit the portrait viewport without horizontal overflow and that editor actions meet the touch target minimum.
Lifecycle mobile coverage checks the stacked inventory fits the portrait viewport without horizontal overflow and uses touch-sized rows.
Widget dialog mobile coverage verifies the dialog remains a full-width bottom sheet aligned to the viewport bottom, renders no resize separators, move handle or maximize control, keeps the close button at least 44px, and has no horizontal overflow.
