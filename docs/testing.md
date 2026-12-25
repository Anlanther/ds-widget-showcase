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

`tests/research-workspace.spec.ts` covers the cross-domain research pilot using the shared `tests/fixtures/app-fixture.ts` reset, which calls `POST /api/dev/reset` before each test and restores the seeded app catalog, pilot composition and access rules.
It uses personas `admin`, `analyst` and `viewer` through `AuthorizePage.signInAs`:

- `analyst` opens the private Portfolio Desk app first, then opens the Research Workspace app, selects `instrument-001` in Security Search, and asserts that Credit Ratings resolves `AA-` and Portfolio Exposure resolves `2.4%` while the Portfolio Desk placement stays on its no-selection state.
- `admin` reads `GET /api/compositions/research-workspace`, gets `409` for a stale `expectedRevision`, succeeds with the current revision, and gets `400` for a composition referencing an unknown widget type.
- `viewer` is denied the hidden `builtin:portfolio-desk` app, gets a locked read-only `app:builtin:research-workspace:research` workspace, sees neither `credit-ratings` nor `portfolio-exposure`, selects an instrument without leaking rating or exposure data, and gets `403` when attempting to write a composition.

The Credit Ratings and Portfolio Exposure consumers render the shared `@widget-kit/instrument` `WkInstrumentPanel` component, so the spec also verifies cross-domain shared component reuse without widget-to-widget imports or host changes.
Run the spec and the registry, tooling and inventory checks with:

```sh
npx nx run projects:check
npx nx run releases:check
npx nx run interop:check-docs
npx nx run ports:check
npm run test:tools
npm run test:visual -- tests/research-workspace.spec.ts tests/interop.spec.ts tests/workbench-layout.spec.ts tests/widget-state.spec.ts
```

## Widget release coverage

`tests/release/release-catalogue.spec.ts` is the deployed host smoke test for versioned releases and runs with `npm run test:release`.
It resets the backend through the same `tests/fixtures/app-fixture.ts` path, overrides `runtime-config.json` with `catalogueUrl: "/api/catalogues/development"` and `allowedRemoteOrigins: ["http://localhost:4300"]`, and verifies:

- `analyst` loads the combined Research Workspace from `http://localhost:4300/releases/widgets/<project>/<widget>/<version>/remoteEntry.js` assets, selects `instrument-001`, and sees Credit Ratings and Portfolio Exposure resolve without widget dev servers or a host rebuild.
- Promoting `issuer-research` from `1.0.0` to `1.1.0` advances its pointer revision and catalogue revision while the `portfolio-exposure` pointer stays at revision `1`; stale revisions return `409`, an `analyst` write to another project's pointer returns `403`, and rollback restores only the promoted project before the research flow runs again.
- `viewer` receives a catalogue snapshot without `credit-ratings` or `portfolio-exposure` while keeping `security-search`.
- `admin` disables and restores `security-search` with a reason and expected catalogue revision, observes the `widget-unavailable` placeholder with the recorded reason while saved placement IDs stay unchanged, and sees `disable` and `restore` entries in `GET /api/releases/audit`.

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
It uses `data-test` attributes for the compact workspace bar, stacked widget grid, workspace drawer, widget menu, and existing app, auth, and dialog elements.
Compact workspace assertions in `tests/workbench-layout.spec.ts` use the `wsgrid-stack` test ID, while desktop Gridster assertions continue to use `wsgrid-gridster` and `wsgrid-item`.
