---
name: setup-e2e-tests
description: Sets up Playwright end-to-end tests for a web project. It checks/installs Playwright, creates a page-object-model test suite (tests/fixtures, tests/pages, tests/models, tests/utils), and writes basic tests from a feature overview the user provides. Use when the user wants to add, scaffold, or initialize E2E/Playwright tests. In this repository, the page-object layout and app-fixture rules apply to root tests/ suites, while widget-local suites follow the direct Playwright widget pattern in docs/testing.md.
---

# Set Up End-to-End Tests (Playwright)

This skill bootstraps a Playwright E2E suite that follows a page-object-model layout:

In this repository, this layout and the page-object and `app-fixture` rules below apply to root `tests/` suites that cover showcase-level behaviour.
Widget-local Playwright suites live under `apps/widgets/<domain>/<widget-group>/<widget>/tests/` with their own `playwright.config.ts` and `e2e` target, and follow the direct Playwright widget pattern in [testing.md](../../../docs/testing.md) with `openWidgetPreview` and `collectPageDiagnostics` from `@testing-utils/testing-utils` plus small local helpers instead of page objects, `app-fixture`, or root `tests/**` imports.

```
tests/
├── fixtures/
│   └── app-fixture.ts        # extends Playwright's base test with page-object fixtures
├── pages/
│   ├── <page-name>-page.ts   # one class per page/view
│   └── components/           # smaller reusable UI pieces (dialogs, menus, drawers)
├── models/                   # TypeScript types/enums for forms, URLs, layout and payloads
├── utils/                    # helpers; a mocks/ subfolder for JSON/API fixtures
├── shell/                    # workbench, mobile and shell flows
├── catalog/                  # app and workspace catalog flows
├── compositions/             # composition authoring, research and workflow flows
├── interop/                  # messaging and channel flows
├── widgets/                  # widget showcase behaviour and lifecycle
├── examples/                 # seeded example apps
└── visual/                   # visual baselines, run by the root config
```

Keep deployment, release and Storybook suites in their dedicated `tests/deployment/`, `tests/release/` and `tests/storybook/` folders because each has its own Playwright config.

## Project rules for root specs

- Register every root spec in the owning project record's `e2eSuites` entry with `suiteId`, `specs`, `config`, `tier` and optional `integration: true`; run `npx nx run projects:check` to catch missing or conflicting records.
- Keep one spec per feature or boundary and remove assertions already owned by another spec.
- Move repeated navigation, locators, assertions and layout probes into page objects or component page objects rather than copying helpers between specs.
- Keep a spec focused; split when a file grows past roughly 300 lines or a `describe` covers unrelated flows.
- Use one shared `tests/utils/reset-state.mjs` and pass the workspace-relative state file path from package scripts; never copy reset scripts into suite folders.
- Run `npm run test:e2e:plan` to see which suites a change selects, and `npm run test:e2e:affected` to run them.
- Specs import `test` and `expect` from `../fixtures/app-fixture` (or the relevant relative path), never directly from `@playwright/test`.

Every path in this skill is relative to the project you are working in. The templates
referenced below ship inside this skill's `templates/` directory; copy and adapt them.

Follow the steps in order. Ask for user input only where explicitly told to (Step 2).

---

## Step 0: Detect the project type and layout

1. Inspect the repo root and any app subdirectory. Look for `package.json`,
   framework configs (e.g. `angular.json`, `next.config.*`, `vite.config.*`), and `src/`.
2. If the project is a monorepo (multiple `package.json` files), ask the user which
   app/package the E2E tests belong to, and run all commands with `cd` into that directory.
3. Record:
    - The **package root** where `node_modules`, `package.json`, and `playwright.config.ts` will live.
    - The **dev server** (start command + URL). Read it from the `start`/`dev` script and its port.
    - The **language** (TypeScript preferred; match the repo).
    - The **test scripts** already present in `package.json`.

## Step 1: Ensure Playwright is installed and configured

Run these from the package root:

1. If `@playwright/test` appears in `devDependencies` or `node_modules/@playwright/test` exists, skip installing it.
   Otherwise run `npm install -D @playwright/test` (or `yarn`/`pnpm` if that's the lockfile present - never mix).
2. Ensure browser binaries exist: run `npx playwright install chromium`
   (add `--with-deps` only on Linux CI; don't run it on macOS/Windows). If the install fails
   due to network restrictions, tell the user and continue - tests won't run but scaffolding can proceed.
3. If `playwright.config.ts` does **not** exist, create it from `templates/playwright.config.ts`.
   Edit it so that:
    - `testDir` is `./tests`.
    - `webServer.command` matches the project's dev server and `webServer.url` matches its port.
    - Only the `chromium` project is included unless the user asks for more browsers.
4. If a `playwright.config.ts` already exists, do not overwrite it; adapt only the parts that are missing
   (e.g. add a `webServer` block if absent) and tell the user what you changed.
5. Add npm scripts if missing: `"test:e2e": "playwright test"` and `"test:e2e:ui": "playwright test --ui"`.

## Step 2: Ask the user for an application overview

Ask the user (this is the required prompt) using a short numbered list:

1. **What does the application do?** (one or two sentences)
2. **What are the main features / user flows?** (e.g. "create an item", "search", "log in")
3. **Which entry page(s) should tests start from?** (e.g. a landing page, a dashboard, a login page -
   include the URL/path if it differs from the dev server root)
4. **What should tests select on?** (Are there stable `data-test` attributes, roles, or
   visible text? Prefer `data-test` and `getByTestId` following
   `.github/instructions/test-ids-instructions.md`; note any mock API or DB the app depends on.)
5. **Do you already have a sample/mock data format** (JSON fixtures, API responses) tests can reuse?

Wait for the answers before generating tests. If the user already provided this information
in the conversation, don't re-ask - restate your understanding in one line and proceed.

## Step 3: Map the overview to pages and components

- Turn each distinct **entry page / top-level view** into a class in `tests/pages/` (e.g. `login-page.ts` → `LoginPage`).
- Turn each **dialog, menu, drawer, or reusable widget** into a class in `tests/pages/components/`.
- If the feature list references the same element across pages (e.g. a nav menu) create it once and compose it into the pages that use it.

Naming: `kebab-case.ts` file with an `UpperCamelCase` class. Match any class-naming convention already in the repo.

## Step 4: Create the folder structure and supporting files

Create these in the package root. Use the templates under `templates/` as the starting point
and adapt every value (base URL, class names, routes) to this project.

1. `tests/models/url.model.ts` - from `templates/url.model.ts`. Set the base URL to the dev server URL
   and add any API URL the app calls.
2. `tests/models/selectors.model.ts` - an enum of selectors for elements that must be stable or appear
   in multiple page objects (only add ones you actually use).
3. `tests/utils/util-functions.ts` - from `templates/util-functions.ts`. Include:
    - an API mock helper (fulfill/fail a route) if the app makes network calls, and
    - a `getMock…()` helper that builds test data objects with optional overrides.
      Drop helpers that don't apply; add app-specific ones if useful.
4. `tests/utils/mocks/` - add JSON/TS fixture files only if the user provided data formats in Step 2,
   or derive minimal fixtures from what the app expects.
5. `tests/pages/*.ts` - one page-object class per page, built from `templates/page-object.ts`.
    - Store `readonly page: Page` and declare locators as `private readonly`.
    - Assign locators in the constructor using `getByTestId` for application widgets and role/placeholder/label locators for overlays or third-party controls (avoid brittle CSS when possible).
    - Expose one method per user action/assertion, and wrap each **public** method body in `test.step('<human readable step>', async () => { ... })`.
    - Assertions live in the page object (using `expect` from `@playwright/test`), so specs read as flows.
6. `tests/pages/components/*.ts` - same rules as pages, one class per reusable component.
7. `tests/fixtures/app-fixture.ts` - from `templates/app-fixture.ts`. Extend Playwright's `base` test,
   declare one fixture per page/component class, and instantiate each with `new X(page)`.

## Step 5: Write basic tests from the overview

For every main feature/flow the user listed, create a spec in the matching concern folder (for example `tests/shell/<feature>.spec.ts` or `tests/widgets/<feature>.spec.ts`) importing `test` from `../fixtures/app-fixture` (never directly from `@playwright/test`), then register it in the owning project record's `e2eSuites`.

For each spec, cover the baseline happy path and one or two obvious edge/negative cases, e.g.:

- **Smoke / load**: the entry page renders and shows expected content.
- **Primary action**: the main flow succeeds and produces the expected UI state.
- **Validation / error**: an invalid input or unavailable backend shows the correct message.

Organise related assertions with `test.describe(...)` when a spec has more than a couple of tests.
Use plain data setup at the top of each test; call only page-object methods (and util helpers) inside the test body.
Do not invent selectors or DOM structure - if you cannot confirm an element exists, use a best-guess
role/label and add a `TODO: verify selector` comment; flag these to the user at the end.

Start from `templates/spec.ts` for the spec skeleton; adapt its locators, page objects, and steps to this project.

For responsive UI, add a mobile spec that configures phone portrait and landscape viewports with touch emulation:

```ts
test.describe("mobile", () => {
    test.use({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
    });
});
```

Repeat with `844x390` for landscape, and use `getByTestId` for compact layout assertions.
Assert that `document.documentElement.scrollWidth - window.innerWidth` is at most 1, interactive targets are at least 44px, text inputs are at least 16px, and overlays stay inside the viewport.

## Step 6: Handle API/backend dependencies

- If the app talks to a backend that may not run in the test environment, use the route-mocking
  helpers in `tests/utils/util-functions.ts` to stub network responses via `page.route(...)`.
- If there is a deterministic "offline"/"demo" mode in the app, prefer it for basic tests.
- Do not hardcode secrets or real credentials. Use the user-provided mock data only.

## Step 7: Keep TypeScript happy

- Only test files should import from `@playwright/test` and from `tests/**`.
- If the app has strict TS settings (`strict`, `noPropertyAccessFromIndexSignature`), follow them:
  use bracket access for env vars (`process.env['CI']`), annotate return types on utility functions, etc.
- Do not add test files to the production `tsconfig` `include` unless the project already does this;
  Playwright compiles the test files itself.

## Step 8: Validate

From the package root (add `cd <package-root>` first in any command run from the repo root):

1. Run `npx tsc --noEmit -p tsconfig.json` only if tests are included there; otherwise rely on Playwright's compile.
2. List tests without opening a browser: `npx playwright test --list`. This must succeed - if it fails, fix import/type errors before continuing.
3. Optionally run a single fast smoke spec: `npx playwright test tests/<smoke>.spec.ts --project=chromium`.
    - If the dev server can't start or browsers aren't installed, report the failure clearly and skip; do not claim the suite passed.

## Step 9: Set up a CI workflow

Create a GitHub Actions workflow so the suite runs on every pull request.

1. Determine the repo root and the app's path relative to it. If the package root is the repo
   root, use paths as-is; if it's a subdirectory (monorepo), prefix every `working-directory` /
   cache / artifact path with that subdirectory (e.g. `apps/web/package-lock.json`,
   `apps/web/playwright-report/`).
2. Create `.github/workflows/playwright.yml` in the repo root from `templates/playwright.yml`
   (the `templates/` directory of this skill). Adjust:
    - `branches` under `pull_request` to the project's default/protected branch (usually `main`).
    - `cache-dependency-path` to the discovered lockfile (e.g. `yarn.lock`/`pnpm-lock.yaml`); if the
      project uses yarn/pnpm, switch `cache`, `npm ci`, and subsequent commands accordingly.
    - Node version to match the project (`.nvmrc`, `engines`, or Dockerfile).
3. If a Playwright workflow already exists, do not overwrite it - merge in any missing pieces
   (browser cache, artifact uploads, `concurrency`) and tell the user what you changed.
4. Keep the template's defaults unless the user asks otherwise:
    - Runs on `pull_request` only, with `concurrency` + `cancel-in-progress` to cancel stale runs.
    - Caches Playwright browsers keyed on the installed Playwright version.
    - Installs only Chromium with `--with-deps` (Linux CI is the only place to use `--with-deps`).
    - Sets `CI=true` and `HEADLESS=true` so the config runs headless (see `playwright.config.ts`,
      which reads `HEADLESS`).
    - Uploads `playwright-report/` and `test-results/` artifacts with `if: ${{ !cancelled() }}` so
      reports are kept even when tests fail.
5. Make sure the artifact/report paths match this project's `playwright.config.ts` `reporter`
   (`html` writes `playwright-report/`) and `outputDir` (default `test-results/`).

## Step 10: Summarise for the user

Report:

- What was installed/created (Playwright version, config, folders, files).
- Which features were turned into tests.
- How to run them locally (`npm run test:e2e`, `npm run test:e2e:ui`) and that CI runs on pull requests.
- The workflow file created and how to view the uploaded report artifact on a failed run.
- Any `TODO: verify selector` items or mocked APIs that need the user's confirmation.
- Offer a follow-up: run the full suite, add more flows, or wire it into CI.

---

## Templates

- `templates/playwright.config.ts` - base config with just Chromium and a `webServer` block.
- `templates/page-object.ts` - page-object class skeleton with locators + `test.step` methods.
- `templates/app-fixture.ts` - fixture factory extending Playwright's base test.
- `templates/url.model.ts` - URL enum.
- `templates/util-functions.ts` - network mock + mock-data helpers.
- `templates/spec.ts` - spec skeleton that uses the fixture.
- `templates/playwright.yml` - GitHub Actions workflow (Chromium, browser cache, artifacts).
