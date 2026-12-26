# Testing Conventions

Showcase and widget templates expose stable `data-test` attributes for Playwright locators.
The full rule set lives in [.github/instructions/test-ids-instructions.md](../.github/instructions/test-ids-instructions.md); this document summarizes the convention and Playwright usage.

## Test attribute format

Use one attribute, `data-test`, with lowercase kebab-case values:

```html
data-test="<scope>-<target>"</target></scope>
```

- `<scope>` is a globally distinct owner ID of at most 10 characters.
- `<target>` is the element purpose or a stable model key, never an index, count, or visible text.
- Repeated components and widgets are scoped by an ancestor test ID rather than globally unique nested values.

## Scope IDs

| Scope        | Owner                                              |
| ------------ | -------------------------------------------------- |
| `shell`      | Showcase shell, tabs, user menu, help, lock status |
| `notif`      | Notification center and notification panel         |
| `auth`       | Authorize and auth callback pages                  |
| `apps`       | Apps directory                                     |
| `my-apps`    | My Apps page                                       |
| `app-card`   | App card component                                 |
| `appedit`    | App editor dialog                                  |
| `workspace`  | Workspace page                                     |
| `wmenu`      | Widget menu                                        |
| `wsidebar`   | Workspace sidebar                                  |
| `wsgrid`     | Workspace grid and Gridster host                   |
| `wsedit`     | Workspace editor dialog                            |
| `wgedit`     | Widget editor dialog                               |
| `channel`    | Channel selector                                   |
| `widget`     | Remote widget wrapper and unavailable placeholder  |
| `wframe`     | Shared widget frame                                |
| `wkchart`    | Shared widget-kit chart component                  |
| `core-grid`  | Core Grid widget                                   |
| `core-chart` | Core Chart widget                                  |
| `cfilter`    | Core Filter widget                                 |
| `sendmsg`    | Send Message widget                                |
| `recvmsg`    | Receive Message widget                             |
| `msglog`     | Message Logger widget                              |
| `sconsole`   | Showcase Console widget                            |
| `core-chat`  | Core Chat widget                                   |
| `wkchat`     | Shared widget-kit chat components                  |
| `secsearch`  | Security Search research widget                    |
| `credrat`    | Credit Ratings research widget                     |
| `pfexpo`     | Portfolio Exposure widget                          |
| `ordblot`    | Order Blotter trading execution widget             |
| `composer`   | Compositions page, list and toolbar                |
| `compedit`   | Composition editor and placements                  |
| `compcat`    | Composition catalogue search and results           |
| `compimp`    | Composition import dialog                          |
| `compexp`    | Composition export dialog                          |

Add a new short alias to the table when a new owner needs one, keeping it at most 10 characters.

## Placement

- Put `data-test` on the interactive or asserted element.
- Do not assert visibility on `data-test` hosts that use `display: contents`, such as `ds-dialog`; locate open dialogs by role and heading instead.
- For design system components, place `data-test` on the component host; scope to an inner native control when needed.
- Widget root components set `data-test="<scope>-root"` in component host metadata and annotate `app-widget-frame` with `data-test="wframe-root"`.
- `ds-tabs` and `ds-nav-list` accept a `testId` on each tab or nav item so dynamic entries render `data-test` on the interactive button.
- Keep accessibility names and roles unchanged; `data-test` is additive.

## Playwright configuration

Root and widget Playwright configs set `use.testIdAttribute: "data-test"`, so tests use `getByTestId` directly:

```ts
await page.getByTestId("apps-directory").getByTestId("app-card-orders").click();
await page.getByTestId("wmenu-add-core-grid").click();
await page.getByTestId("sconsole-message").locator("input").fill("Hello");
```

Prefer `getByTestId` for application and widget elements. Keep role locators for overlay options and third-party DOM such as AG Grid and Gridster internals.

## Local server lifecycle

`npm run test:visual` starts the backend, gateway, showcase and widget dev servers through Playwright `webServer`, and reuses existing processes when `CI` is not set.
`npm run test:release` runs `tests/release/release-catalogue.spec.ts` through `playwright.release.config.ts`, builds and publishes the fixture releases first, and starts only the backend, gateway and showcase because the deployed catalogue loads immutable versioned remote assets.
Run `npm run stop:local` before `npm run test:visual` or `npm run test:release` whenever backend code, seeds, compositions, release fixtures or widget inventory changed so Playwright does not reuse stale servers.
`npm run stop:local` stops the fixed showcase, gateway and backend ports from `tools/ports/ports.json` plus every widget dev server port from the shared widget inventory.

Use `npm run test:visual:update` for changed-only snapshot updates.
For a targeted update, run:

```sh
node tests/visual/reset-state.mjs && npx playwright test tests/visual/showcase.visual.spec.ts --update-snapshots=changed
```

Adding or moving a widget remote changes `apps/showcase/public/module-federation.manifest.json`; seeding a new catalog app changes the `apps-directory` visual baseline.

## Research workspace pilot coverage

`tests/research-workspace.spec.ts` covers the cross-domain research pilot using the shared `tests/fixtures/app-fixture.ts` reset, which calls `POST /api/dev/reset` before each test and restores the seeded app catalog, shared compositions, composition publications, release fixtures and access rules.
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
npm run test:visual -- tests/research-workspace.spec.ts tests/composition-authoring.spec.ts tests/interop.spec.ts tests/workbench-layout.spec.ts tests/widget-state.spec.ts
```

## Composition authoring coverage

`tests/composition-authoring.spec.ts` covers workflow maintainer authoring and promotion through the `Compositions` tab and local backend APIs:

- `analyst` opens the `Research Task Routing` composition, adds a cross-domain `portfolio-exposure` widget to the `Routing` workspace, saves revision `2`, publishes it to `development` as publication `2`, and receives `403` when attempting to promote the `portfolio-exposure` widget release pointer without its release approver team.
- The same test exports the versioned `composition-export` document through the UI, imports the unchanged document through the UI, sees an idempotent unchanged import at revision `2`, and receives `409` for a stale API import with expected revision `1`.
- `admin` disables `portfolio-exposure` in `development`, sees the publication request for `client-reporting` fail with `400`, an unavailable error and matching `details` while the publication revision stays at `1`, and sees an invalid widget reference rejected before any composition write.
- `viewer` searches the deployed catalogue and receives neither `credit-ratings` nor `portfolio-exposure`, while `publishes=research.instrument-selected.v1` returns only `security-search`; a viewer composition write returns `403`.

The composition authoring page also has portrait mobile coverage in `tests/mobile.spec.ts`, and `tests/interop.spec.ts` verifies workspace-scoped private channels and app-wide shared colour routing through the `__showcase.channels` debug bridge.
The authoring spec logs a `[pilot-measurement] timeToComposeWorkspaceMs` observation used for the reviewed pilot record in `configuration/measurements/pilot.json`.
Run the registry, backend and tooling checks with:

```sh
npx nx run projects:check
npx nx run local-backend:test
npx nx run projects:test
npm run test:tools
npm run test:visual -- tests/composition-authoring.spec.ts tests/workflow-expansion.spec.ts tests/research-workspace.spec.ts tests/interop.spec.ts tests/mobile.spec.ts
```

## Batch 4 and 5 workflow expansion coverage

`tests/workflow-expansion.spec.ts` covers workflow onboarding and the workflow maintainer boundary:

- `analyst` sees all Batch 4 and 5 seeded apps, opens `Operational Risk`, selects an instrument in the oversight workspace and verifies Credit Ratings and Portfolio Exposure update, then switches to the incidents workspace and verifies the core filter, grid and chart render.
- `analyst` is a workflow maintainer for `operational-risk` and `analytics-workbench` through `GET /api/projects`, authors `operational-risk` in the `Compositions` page, saves revision `2`, publishes publication `2` to development, and verifies all Batch 4 and 5 seeded workflows are present in the published composition list without gaining widget release rights.
- The launch-gate and pilot-measurement records are validated by `npx nx run projects:check` and their tooling tests in `tools/projects/launch-gates.test.mjs` and `tools/projects/pilot-measurements.test.mjs`, not by a separate browser workflow.

## Trading execution example coverage

`tests/trading-execution.spec.ts` is the integration suite registered by the `order-execution` project under `trading-execution`.
It opens the seeded `Trading Execution` app as `admin`, verifies the `order-blotter` widget loads without a host change, and checks the summary and stable order row test IDs against the `@order-service/order-service` fixtures.
Run it with:

```sh
npx nx run projects:check
npx nx run ports:check
npm run test:visual -- tests/trading-execution.spec.ts
```

## Widget release coverage

`tests/release/release-catalogue.spec.ts` is the deployed host smoke test for versioned releases and runs with `npm run test:release`.
It resets the backend through the same `tests/fixtures/app-fixture.ts` path, overrides `runtime-config.json` with `catalogueUrl: "/api/catalogues/development"` and `allowedRemoteOrigins: ["http://localhost:4300"]`, and verifies:

- `analyst` loads the combined Research Workspace from `http://localhost:4300/releases/widgets/<project>/<widget>/<version>/remoteEntry.js` assets, selects `instrument-001`, and sees Credit Ratings and Portfolio Exposure resolve without widget dev servers or a host rebuild.
- Promoting `issuer-research` from `1.2.0` to `1.3.0` advances its pointer revision and catalogue revision while the `portfolio-exposure` pointer stays at revision `1` (`1.1.0`); stale revisions return `409`, an `analyst` write to another project's pointer returns `403`, and rollback restores only the promoted project before the research flow runs again.
- `viewer` receives a catalogue snapshot without `credit-ratings` or `portfolio-exposure` while keeping `security-search`.
- `admin` disables and restores `security-search` with a reason and expected catalogue revision, observes the `widget-unavailable` placeholder with the recorded reason while saved placement IDs stay unchanged, and sees `disable` and `restore` entries in `GET /api/releases/audit`.
- `analyst` opens the Research Workspace while the `credit-ratings` remote returns `503`: the widget shows `widget-loading-error` with `widget-retry`, Security Search and Portfolio Exposure still update the selected instrument, the unrelated `Operational Risk` incidents workspace loads its core widgets, only the three used research remotes and one catalogue snapshot are requested, and retry recovers Credit Ratings after the failure clears.

The release spec logs `[pilot-measurement]` lines for `releaseLeadTimeMs`, `rollbackTimeMs` and catalogue startup request counts used in `configuration/measurements/pilot.json`.
Use stable backend paths and project, release, widget type and placement IDs for release and rollback assertions, and `widget-unavailable` for the unavailable placeholder.
Record the project integration suites in `configuration/projects/<project-id>.json` and include their passed commands in `testEvidence`; the release validation rejects descriptors without the registered suites.
Run the release tooling tests, registry checks and release spec with:

```sh
npx nx run releases:check
npx nx run releases:test
npm run test:tools
npm run test:release
```

## Mobile coverage

`tests/mobile.spec.ts` runs the showcase flows at phone portrait (`390 × 844`) and landscape (`844 × 390`) viewports with touch and mobile emulation.
It uses `data-test` attributes for the compact workspace bar, stacked widget grid, workspace drawer, widget menu, the composition authoring page and editor controls, and existing app, auth, and dialog elements.
Compact workspace assertions in `tests/workbench-layout.spec.ts` use the `wsgrid-stack` test ID, while desktop Gridster assertions continue to use `wsgrid-gridster` and `wsgrid-item`.
Composition authoring mobile coverage checks the page and editor fit the portrait viewport without horizontal overflow and that editor actions meet the touch target minimum.
