# Testing Conventions

Showcase and widget templates expose stable `data-test` attributes for Playwright locators.
The attribute format, owner scope table, placement rules and Playwright locator examples live in [.github/instructions/test-ids-instructions.md](../.github/instructions/test-ids-instructions.md).
This document covers the test layout, suite ownership, Playwright configuration, dynamic E2E selection and suite coverage.

## Test layout

Root Playwright tests live under `tests/` and are grouped by concern.

```
tests/
├── fixtures/app-fixture.ts
├── models/
├── pages/
│   └── components/
├── utils/
├── shell/          # workbench layout and mobile
├── catalog/        # admin app and workspace catalog
├── compositions/   # composition authoring, research workspace, workflow expansion
├── interop/        # messaging and channel routing
├── widgets/        # widget showcase behaviour and lifecycle
├── examples/       # seeded example apps such as trading execution
├── visual/         # visual baselines, run by the root config
├── release/        # release catalogue and release resilience, run by the release config
├── deployment/     # deployed Showcase artifact, run by the deploy config
└── storybook/      # deployed Storybook artifact, run by the Storybook config
```

Keep shared setup in `tests/fixtures`, `tests/models`, `tests/pages`, `tests/pages/components` and `tests/utils`.
Page objects own locators, flows and assertions; specs describe user flows and stay focused on one feature or boundary.
Widget-local Playwright suites live beside the widget under `apps/widgets/<domain>/<widget-group>/<widget>/tests/` and follow the direct Playwright pattern in [Widget-local Playwright tests](#widget-local-playwright-tests).
Do not duplicate a flow in a second spec when an owning spec already asserts it.
Keep the shared backend reset script at `tests/utils/reset-state.mjs`; package scripts pass the workspace-relative state file path.

## Widget-local Playwright tests

Direct Playwright is the standard for widget-local browser tests.
Widget-local tests live in `apps/widgets/<domain>/<widget-group>/<widget>/tests/` and run against the widget standalone preview through the local widget gateway.
Do not use Gherkin or add a BDD layer.
Write one user-visible behaviour per test with a name that describes the outcome, and keep arrange, act, and assert visible in the test body so the spec reads as a behaviour scenario without a custom scenario abstraction.
`widgets-core-grid` in `apps/widgets/core/data-display/core-grid` is the reference implementation.

### Test boundaries

Use each boundary for the behaviour it owns instead of duplicating coverage.

| Boundary                        | Location                                                          | Covers                                                                                                                                        |
| ------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit and tooling tests          | Node test modules under `tools/**`, run with `npm run test:tools` | Pure logic, state helpers, parsers, registries, and workspace tooling where a runner exists. This repository has no widget unit-test runner.  |
| Widget-local Playwright tests   | `apps/widgets/<domain>/<widget-group>/<widget>/tests/`            | User-visible behaviour of one widget through the standalone preview, its controls, its mock services, and its diagnostics.                    |
| Showcase-level Playwright tests | Root `tests/` concern folders                                     | Shell behaviour and integration across apps, workspaces, persistence, interop, dialogs, lifecycle, releases, deployment, and visual coverage. |

Do not duplicate a flow already covered adequately by a showcase-level spec.
Do not add a new unit-test framework to test widget internals; cover the user-visible outcome through the widget preview or extend an existing Node tooling test when the mechanism belongs to tooling.

### Local fixtures and helpers

Use the shared Playwright helpers in `@testing-utils/testing-utils` for cross-widget preview setup: `openWidgetPreview` for loading the standalone preview and waiting for widget readiness, and `collectPageDiagnostics` for console and page error collection.
Keep widget-specific readiness locators, AG Grid or Highcharts locators, test data, actions, and assertions in a small local helper and spec under the widget `tests/` folder.
Let each widget own its domain-specific test data and behaviour.
Name helpers for setup or selector reuse rather than hiding user actions behind a scenario wrapper, and keep the important actions and assertions readable in each test body.
Keep shared helpers out of root `tests/fixtures`, `tests/models`, `tests/pages`, and `tests/utils` unless ownership and test planning are explicitly updated, because changes under those paths select the full E2E set through `tools/test-plan/path-rules/test-infrastructure-rule.mjs`.
Extend `libs/testing-utils` only for genuinely cross-widget preview support; widget-specific behaviour stays with the widget.

### Standalone preview state and service control

Each widget-local suite uses its own `playwright.config.ts` with `use.testIdAttribute: "data-test"` and an `e2e` target in the widget `project.json`.
The config starts only the local widget gateway and that widget dev server, and targets `http://localhost:4300/widgets/<container>/`.

- Use a fresh Playwright page and context for every test so tests stay independent and order-independent.
- The standalone preview renders the widget through `WidgetPreviewShell` with `WidgetStateService` and no persistence handler, so widget state is session-only and resets on page load.
- The standalone preview passes a fixed preview host identity (`widgetId`, `workspaceId`, and `appId` set to `"preview"`); the preview has no initial-state injection or URL query seam.
- Create widget state and simulated failures through UI actions, existing product controls, and documented mock service options instead of test-only branches.
- In-memory mock services are cold Observables with random 1 to 3 second latency and do not make HTTP requests, so `page.route` cannot control them; use existing mock service fixtures and product controls such as Core Grid's simulate save failure and simulate query failure toggles.
- Use Playwright `page.route` only for widgets that make real HTTP requests.
- Do not add lifecycle monkey-patching, test-only production branches, or a new preview state-injection seam; when a required behaviour has no existing seam, report the gap and propose the smallest explicit seam.
- Use Playwright auto-waiting and the existing mock service latency; do not use brittle fixed sleeps.

### Locators and assertions

Set `use.testIdAttribute: "data-test"` in every widget config and prefer `getByTestId` for widget and application elements as described in [.github/instructions/test-ids-instructions.md](../.github/instructions/test-ids-instructions.md).
Use role locators for overlays and accessible controls, and use third-party library DOM selectors such as AG Grid or Highcharts internals only where the library exposes no stable test ID or role.
Assert user-visible results such as banners, values, disabled states, pagination text, row content, tooltip content, editor options, and validation messages.
Verify request payloads or network calls only where the widget contract actually involves HTTP; do not fake a service solely to assert calls that are not part of the contract.
Keep existing meaningful checks such as tooltip content and server-grid parity, and treat console errors, warnings, and page errors as test failures.
Do not expand brittle computed-style assertions unless they guard a documented visual contract.

### Running and discovery

Run a widget-local suite with:

```sh
NX_TUI=false npx nx run widgets-<name>:e2e
```

List the compiled specs without opening a browser with:

```sh
npx playwright test --list --config apps/widgets/<domain>/<widget-group>/<widget>/playwright.config.ts
```

Widget-local suites are discovered from the `e2e` target in each widget `project.json`, not from root `e2eSuites` records.
Adding or splitting spec files under an existing widget `tests/` folder needs no project record change.
`npm run test:e2e:plan` resolves a change under `apps/widgets/<domain>/<widget-group>/<widget>/` to the owning project suites and that widget's local `e2e` target.
Changes under `libs/testing-utils/` select every widget-local `e2e` target because the shared preview helper lives there.

## Suite records and ownership

The suite catalog is derived from project records, not from a separate catalog file.
Every root spec is registered in `e2eSuites` in `configuration/projects/<project-id>.json`.
Each entry declares `suiteId`, `specs`, `config` (`root`, `release`, `deployment` or `storybook`), `tier` (`impacted`, `visual`, `release` or `nightly`) and optional `integration: true`.
A spec may appear in several records only when the suite descriptor is identical.
Shared package records declare `consumerSuites` with the specs that validate their supported consumers.

`npx nx run projects:check` validates that every root spec is assigned to a suite, that suite definitions do not conflict, that specs and consumer suites exist and that release evidence includes every suite marked `integration`.
Widget-local specs stay in `apps/widgets/<domain>/<widget-group>/<widget>/tests/` with their own `playwright.config.ts` and `e2e` target and are discovered from widget `project.json` files.

## Dynamic E2E selection

`tools/test-plan/plan-e2e.mjs` maps changed paths to suites and widget-local `e2e` targets using project records, ownership tags, widget inventory and composition fixtures.
`npm run test:e2e:plan` prints the plan for the current branch against `origin/main`, and `npm run test:e2e:affected` runs it.
See [tools/test-plan/docs/plan-e2e.md](../tools/test-plan/docs/plan-e2e.md) for the classification table and CLI options.

CI runs three tiers.
The `verify` job runs static checks and tooling tests on every pull request and protected-branch push.
The `e2e-plan` job computes the affected suites and emits a matrix; the `e2e` matrix job runs one suite or widget-local target per runner with its own backend state file.
The nightly schedule, manual full runs, `run-all-e2e` labels, host bootstrap and shared runtime changes, shared test infrastructure changes and unknown paths select the full set.
Workflow-only changes under `.github/workflows/` select no E2E suites; use a `run-all-e2e` label or manual dispatch when a workflow change needs E2E coverage.
Shell and workbench changes select the root suites that mount the shell (`shell`, `mobile`, `visual`, `catalog`, `interop` and `widget-lifecycle`) without widget-local targets.
Release, deployment and Storybook suites run when their configuration changes, on the nightly schedule or on manual dispatch.
The Storybook suite in `tests/storybook/storybook.spec.ts` runs against the built Storybook catalog, checks generated docs entries and the Core Grid resizable widget frame story, and opens every story from `index.json` to verify it renders without page or console errors.

## Playwright configuration

Root and widget Playwright configs set `use.testIdAttribute: "data-test"`, so tests use `getByTestId` directly.
Prefer `getByTestId` for application and widget elements, and keep role locators for overlay options and third-party DOM such as AG Grid and Gridster internals.
Widget-local configs start only the local widget gateway and their widget dev server, and keep preview setup and repeated cell locators in a local helper under the widget `tests/` folder as described in [Widget-local Playwright tests](#widget-local-playwright-tests).
The root config reads `PLAYWRIGHT_STATE_FILE` and defaults to `tmp/playwright-visual/state.json`; each suite uses `tmp/playwright-<suiteId>/state.json`.
When a change alters frame ownership, shared UI behavior, or another visible widget contract, update the owning page objects and specs in the same change instead of leaving assertions coupled to the previous DOM or visibility rule.
Shared library changes that alter widget bundles also invalidate release fixture digests, so verify the affected release fixtures before relying on the release suite.

## Local server lifecycle

`npm run test:visual` resets the visual state file and starts the backend, gateway, showcase and widget dev servers through Playwright `webServer`, and reuses existing processes when `CI` is not set.
`npm run test:release` runs the release suites through `playwright.release.config.ts`, builds and publishes the fixture releases first, and starts only the backend, gateway and showcase because the deployed catalogue loads immutable versioned remote assets.
Run `npm run stop:local` before `npm run test:visual` or `npm run test:release` whenever backend code, seeds, compositions, release fixtures or widget inventory changed so Playwright does not reuse stale servers.
`npm run stop:local` stops the fixed showcase, gateway and backend ports from `tools/ports/ports.json` plus every widget dev server port from the shared widget inventory.

Use `npm run test:visual:update` for changed-only snapshot updates.
For a targeted update, run:

```sh
node tests/utils/reset-state.mjs && npx playwright test tests/visual/showcase.visual.spec.ts --update-snapshots=changed
```

Adding or moving a widget remote changes `apps/showcase/public/module-federation.manifest.json`; seeding a new catalog app changes the `apps-directory` visual baseline, and changing the combined Apps page tabs changes both the `apps-directory` and `my-apps` view baselines.

## Research workspace pilot coverage

`tests/compositions/research-workspace.spec.ts` covers the cross-domain research pilot using the shared `tests/fixtures/app-fixture.ts` reset, which calls `POST /api/dev/reset` before each test and restores the seeded app catalog, shared compositions, composition publications, release fixtures and access rules.
It uses personas `admin`, `analyst` and `viewer` through `AuthorizePage.signInAs`:

- `analyst` opens the private Portfolio Desk app first, then opens the Research Workspace app, selects `instrument-001` in Security Search, and asserts that Credit Ratings resolves `AA-` and Portfolio Exposure resolves `2.4%` while the Portfolio Desk placement stays on its no-selection state.
- `admin` reads `GET /api/compositions/research-workspace`, gets `409` for a stale `expectedRevision`, succeeds with the current revision, and gets `400` for a composition referencing an unknown widget type.
- `viewer` is denied the hidden `builtin:portfolio-desk` app, gets a locked read-only `app:builtin:research-workspace:research` workspace, sees neither `credit-ratings` nor `portfolio-exposure`, selects an instrument without leaking rating or exposure data, and gets `403` when attempting to write a composition.

The Credit Ratings and Portfolio Exposure consumers render the shared `@widget-kit/instrument` `WkInstrumentPanel` component, so the spec also verifies cross-domain shared component reuse without widget-to-widget imports or host changes.
Run the spec and the registry, tooling and inventory checks with:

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

`tests/compositions/composition-authoring.spec.ts` covers workflow maintainer authoring and promotion through the `Compositions` tab and local backend APIs:

- `analyst` opens the `Research Task Routing` composition, adds a cross-domain `portfolio-exposure` widget to the `Routing` workspace, saves revision `2`, publishes it to `development` as publication `2`, and receives `403` when attempting to promote the `portfolio-exposure` widget release pointer without its release approver team.
- The same test exports the versioned `composition-export` document through the UI, imports the unchanged document through the UI, sees an idempotent unchanged import at revision `2`, and receives `409` for a stale API import with expected revision `1`.
- `admin` disables `portfolio-exposure` in `development`, sees the publication request for `client-reporting` fail with `400`, an unavailable error and matching `details` while the publication revision stays at `1`, and sees an invalid widget reference rejected before any composition write.
- `viewer` searches the deployed catalogue and receives neither `credit-ratings` nor `portfolio-exposure`, while `publishes=research.instrument-selected.v1` returns only `security-search`; a viewer composition write returns `403`.

The composition authoring page also has portrait mobile coverage in `tests/shell/mobile.spec.ts`, and `tests/interop/interop.spec.ts` verifies workspace-scoped private channels and app-wide shared colour routing through the UI.
The authoring spec logs a `[pilot-measurement] timeToComposeWorkspaceMs` observation used for the reviewed pilot record in `configuration/measurements/pilot.json`.
Run the registry, backend and tooling checks with:

```sh
npx nx run projects:check
npx nx run local-backend:test
npx nx run projects:test
npm run test:tools
npm run test:visual -- tests/compositions/composition-authoring.spec.ts tests/compositions/workflow-expansion.spec.ts tests/compositions/research-workspace.spec.ts tests/interop/interop.spec.ts tests/shell/mobile.spec.ts
```

## Workflow expansion coverage

`tests/compositions/workflow-expansion.spec.ts` covers workflow onboarding and the workflow maintainer boundary:

- `analyst` sees all seeded workflow apps, opens `Operational Risk`, selects an instrument in the oversight workspace and verifies Credit Ratings and Portfolio Exposure update, then switches to the incidents workspace and verifies the core filter, grid and chart render.
- `analyst` is a workflow maintainer for `operational-risk` and `analytics-workbench` through `GET /api/projects`, authors `operational-risk` in the `Compositions` page, saves revision `2`, publishes publication `2` to development, and verifies all seeded workflow compositions are present in the published composition list without gaining widget release rights.
- The launch-gate and pilot-measurement records are validated by `npx nx run projects:check` and their tooling tests in `tools/projects/launch/launch-gates.test.mjs` and `tools/projects/pilot-measurements.test.mjs`, not by a separate browser workflow.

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
They reset the backend through the same `tests/fixtures/app-fixture.ts` path and override `runtime-config.json` with `catalogueUrl: "/api/catalogues/development"` and `allowedRemoteOrigins: ["http://localhost:4300"]`.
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
It covers opening `core-chart` from a `core-grid` cell, payload titles, `host().dialog.context` consumption, ignored action and edit-mode clicks, opening `core-doc-viewer` with validated source context and rejecting overlong context values, pointer and keyboard resize, move-handle dragging and disabled movement, maximize and restore, close confirmation, close button, Escape, backdrop, focus restoration, stacked dialogs, rejected missing, disabled, hidden, and invalid payloads, locked read-only targets, transient widget-state pruning, tab and workspace switches, and active workspace channel publish and subscribe behavior.
The spec adds the `wdialog` test ID scope for host wrapper and content elements while locating dialogs by role and heading, frame actions by accessible name and window frame test IDs, and resize separators by accessible name.

## Lifecycle console and widget menu coverage

`tests/widgets/widget-lifecycle.spec.ts` opens the Research Workspace so host-side usage is recorded, then opens the Lifecycle tab as `analyst`.
It verifies the grouped widget inventory, lifecycle status, composition reach, recorded render count, advisory consolidation signals, domain and capability-group filtering, search filtering, and that the widget picker is grouped by capability group and searches group names.
Widget counts and composition placement expectations are derived from `configuration/widgets` and `configuration/apps/*/composition.json` through `tests/utils/configuration-fixtures.ts`.
The spec uses `lifecycle-*` test IDs and the authenticated `GET /api/widget-lifecycle` report.

## Mobile coverage

`tests/shell/mobile.spec.ts` runs the showcase flows at phone portrait (`390 × 844`) and landscape (`844 × 390`) viewports with touch and mobile emulation.
It uses `data-test` attributes for the compact workspace bar, stacked widget grid, workspace drawer, widget menu, the composition authoring page and editor controls, and existing app, auth, and dialog elements.
Compact workspace assertions in `tests/shell/workbench-layout.spec.ts` use the `wsgrid-stack` test ID, while desktop Gridster assertions continue to use `wsgrid-gridster` and `wsgrid-item`.
Composition authoring mobile coverage checks the page and editor fit the portrait viewport without horizontal overflow and that editor actions meet the touch target minimum.
Lifecycle mobile coverage checks the stacked inventory fits the portrait viewport without horizontal overflow and uses touch-sized rows.
Widget dialog mobile coverage verifies the dialog remains a full-width bottom sheet aligned to the viewport bottom, renders no resize separators, move handle, or maximize control, keeps the close button at least 44px, and has no horizontal overflow.
