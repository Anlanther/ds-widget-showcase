# Testing Conventions

Showcase and widget templates expose stable `data-test` attributes for Playwright locators.
The attribute format, owner scope table, placement rules and Playwright locator examples live in [.github/instructions/test-ids-instructions.md](../.github/instructions/test-ids-instructions.md).
This document covers the test layout, widget-local and showcase-level suites, suite ownership records, dynamic E2E selection, Playwright configuration and server lifecycle.
Per-suite coverage, assertions and run commands live in [test-suite-coverage.md](./test-suite-coverage.md).

## Test layout

Root Playwright specs live under `tests/` and are grouped by concern.

| Folder                | Covers                                                                                   |
| --------------------- | ---------------------------------------------------------------------------------------- |
| `tests/shell/`        | Workbench layout, mobile, admin tabs, drag placement, widget dialogs and release details |
| `tests/catalog/`      | Admin app and workspace catalog                                                          |
| `tests/compositions/` | Composition authoring, research workspace and workflow expansion                         |
| `tests/interop/`      | Messaging and channel routing                                                            |
| `tests/widgets/`      | Widget showcase behaviour and lifecycle                                                  |
| `tests/examples/`     | Seeded example apps such as trading execution                                            |
| `tests/visual/`       | Visual baselines, run by the root config                                                 |
| `tests/release/`      | Release catalogue and release resilience, run by the release config                      |
| `tests/deployment/`   | Deployed Showcase artifact, run by the deploy config                                     |
| `tests/storybook/`    | Deployed Storybook artifact, run by the Storybook config                                 |

Keep shared setup in `tests/fixtures/app-fixture.ts`, `tests/models`, `tests/pages`, `tests/pages/components` and `tests/utils`.
Keep the shared backend reset script at `tests/utils/reset-state.mjs`; package scripts pass the workspace-relative state file path.
Page objects own locators, flows and assertions, while specs describe user flows and stay focused on one feature or boundary.
Do not duplicate a flow in a second spec when an owning spec already asserts it.
Widget-local Playwright suites live beside the widget under `apps/widgets/<domain>/<widget-group>/<widget>/tests/` and follow the direct Playwright pattern below.

## Widget-local Playwright tests

Direct Playwright is the standard for widget-local browser tests.
Widget-local suites run against the widget standalone preview through the local widget gateway.
`widgets-core-grid` in `apps/widgets/core/data-display/core-grid` is the reference implementation.
Do not use Gherkin or add a BDD layer.
Write one user-visible behaviour per test with a name that describes the outcome, and keep arrange, act and assert visible in the test body without a custom scenario abstraction.

### Test boundaries

Use each boundary for the behaviour it owns instead of duplicating coverage.

| Boundary                        | Location                                                          | Covers                                                                                                                                       |
| ------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit and tooling tests          | Node test modules under `tools/**`, run with `npm run test:tools` | Pure logic, parsers, registries and workspace tooling. This repository has no widget unit-test runner.                                       |
| Widget-local Playwright tests   | `apps/widgets/<domain>/<widget-group>/<widget>/tests/`            | User-visible behaviour of one widget through the standalone preview, its controls, mock services and diagnostics.                            |
| Showcase-level Playwright tests | Root `tests/` concern folders                                     | Shell behaviour and integration across apps, workspaces, persistence, interop, dialogs, lifecycle, releases, deployment and visual coverage. |

Do not add a new unit-test framework to test widget internals; cover the user-visible outcome through the widget preview, or extend an existing Node tooling test when the mechanism belongs to tooling.

### Local fixtures and helpers

Use the shared helpers in `@testing-utils/testing-utils` for cross-widget preview setup: `openWidgetPreview` loads the standalone preview and waits for readiness, and `collectPageDiagnostics` collects console and page errors.
Keep widget-specific readiness, AG Grid or Highcharts locators, test data, actions and assertions in a small local helper and spec under the widget `tests/` folder, and let each widget own its own test data and behaviour.
Name helpers for setup or selector reuse rather than hiding user actions behind a scenario wrapper.
Keep shared helpers out of root `tests/fixtures`, `tests/models`, `tests/pages` and `tests/utils` unless ownership and test planning are explicitly updated, because changes under those paths select the full E2E set through `tools/test-plan/path-rules/test-infrastructure-rule.mjs`.
Extend `libs/testing-utils` only for genuinely cross-widget preview support.

### Standalone preview state and service control

Each widget-local suite uses its own `playwright.config.ts` with `use.testIdAttribute: "data-test"` and an `e2e` target in the widget `project.json`.
The config starts only the local widget gateway and that widget dev server, and targets `http://localhost:4300/widgets/<container>/`.

- Use a fresh Playwright page and context for every test so tests stay independent and order-independent.
- The standalone preview renders the widget through `WidgetPreviewShell` with `WidgetStateService` and no persistence handler, so widget state is session-only and resets on page load.
- The preview passes a fixed preview host identity (`widgetId`, `workspaceId` and `appId` set to `"preview"`) and has no initial-state injection or URL query seam.
- Create widget state and simulated failures through UI actions, existing product controls and documented mock service options instead of test-only branches.
- In-memory mock services are cold Observables with random 1 to 3 second latency and make no HTTP requests, so `page.route` cannot control them; use existing mock service fixtures and product controls such as Core Grid's simulate save failure and simulate query failure toggles.
- Use Playwright `page.route` only for widgets that make real HTTP requests.
- Do not add lifecycle monkey-patching, test-only production branches or a new preview state-injection seam; when a required behaviour has no existing seam, report the gap and propose the smallest explicit seam.
- Use Playwright auto-waiting and the existing mock service latency; do not use brittle fixed sleeps.

### Locators and assertions

Prefer `getByTestId`, and keep role locators for overlays and third-party DOM such as AG Grid, Highcharts or Gridster internals that expose no stable test ID or role.
Assert user-visible results such as banners, values, disabled states, pagination text, row content, tooltip content, editor options and validation messages.
Verify request payloads or network calls only where the widget contract actually involves HTTP; do not fake a service to assert calls that are not part of the contract.
Keep existing meaningful checks such as tooltip content and server-grid parity, and treat console errors, warnings and page errors as test failures.
Do not expand brittle computed-style assertions unless they guard a documented visual contract.

### Running and discovery

Run a widget-local suite with `NX_TUI=false npx nx run widgets-<name>:e2e`, and list its compiled specs without opening a browser with:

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
`npx nx run projects:check` validates that every root spec is assigned to a suite, that suite definitions do not conflict, that specs and consumer suites exist, and that release evidence includes every suite marked `integration`.

## Dynamic E2E selection

`tools/test-plan/plan-e2e.mjs` maps changed paths to suites and widget-local `e2e` targets using project records, ownership tags, widget inventory and composition fixtures.
`npm run test:e2e:plan` prints the plan for the current branch against `origin/main`, and `npm run test:e2e:affected` runs it.
The classification table and CLI options live in [tools/test-plan/docs/plan-e2e.md](../tools/test-plan/docs/plan-e2e.md).

CI runs a `verify` job for static checks and tooling tests, an `e2e-plan` job that computes the affected suites and emits a matrix, and an `e2e` matrix job that runs one suite or widget-local target per runner with its own backend state file; see [workflows.md](./workflows.md#ciyml) for job steps and dispatch inputs.
The nightly schedule, manual full runs, `run-all-e2e` labels, host bootstrap and shared runtime changes, shared test infrastructure changes and unknown paths select the full set.
Workflow-only changes under `.github/workflows/` select no E2E suites; use a `run-all-e2e` label or manual dispatch when a workflow change needs E2E coverage.
Shell and workbench changes select the root suites that mount the shell (`shell`, `mobile`, `visual`, `catalog`, `interop` and `widget-lifecycle`) without widget-local targets.
Release, deployment and Storybook suites run when their configuration changes, on the nightly schedule or on manual dispatch.

## Playwright configuration

Root and widget configs set `use.testIdAttribute: "data-test"`.
The root config reads `PLAYWRIGHT_STATE_FILE` and defaults to `tmp/playwright-visual/state.json`; each suite uses `tmp/playwright-<suiteId>/state.json`.
When a change alters frame ownership, shared UI behaviour or another visible widget contract, update the owning page objects and specs in the same change instead of leaving assertions coupled to the previous DOM or visibility rule.
Shared library changes that alter widget bundles also invalidate release fixture digests, so verify the affected release fixtures before relying on the release suite.

## Local server lifecycle

`npm run test:visual` resets the visual state file and starts the backend, gateway, showcase and widget dev servers through Playwright `webServer`, reusing existing processes when `CI` is not set.
`npm run test:release` runs the release suites through `playwright.release.config.ts`, first builds the fixture widget projects and publishes their fixture releases, then starts only the backend, gateway and showcase because the deployed catalogue loads immutable versioned remote assets.
Run `npm run stop:local` before either command whenever backend code, seeds, compositions, release fixtures or widget inventory changed so Playwright does not reuse stale servers.
`npm run stop:local` stops the fixed showcase, gateway and backend ports from `tools/ports/ports.json` plus every widget dev server port from the shared widget inventory.

Use `npm run test:visual:update` for changed-only snapshot updates, or target one spec:

```sh
node tests/utils/reset-state.mjs && npx playwright test tests/visual/showcase.visual.spec.ts --update-snapshots=changed
```

Adding or moving a widget remote changes `apps/showcase/public/module-federation.manifest.json`; seeding a new catalog app changes the `apps-directory` visual baseline, and changing the combined Apps page tabs changes both the `apps-directory` and `my-apps` view baselines.

## Root spec coverage

Coverage, assertions, run commands and the suite index live in [test-suite-coverage.md](./test-suite-coverage.md).
