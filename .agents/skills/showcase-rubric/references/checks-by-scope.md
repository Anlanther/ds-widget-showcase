# Checks by Scope

Use this reference to choose the right checks for a `showcase-rubric` audit.
Run cheap checks first and ask before expensive validation.
Record exact commands, pass or fail results, skipped checks and reasons.

## Cheap checks

| Check                         | Command                          | Use when                                                                                                         |
| ----------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Docs and Markdown             | `npm run docs:check`             | Docs, indexes, READMEs, ADRs, links or Markdown changed.                                                         |
| Project and ownership records | `npx nx run projects:check`      | Project records, tags, suite records, shared packages, app seeds, widget inventory or lifecycle records changed. |
| Ports and widget inventory    | `npx nx run ports:check`         | Widget remotes, ports, dev manifest or devcontainer ports changed.                                               |
| Interop docs                  | `npx nx run interop:check-docs`  | `libs/interop`, host commands, messages, channels or interop docs changed.                                       |
| Tooling tests                 | `npm run test:tools`             | Files under `tools/**` changed.                                                                                  |
| Tool module limits            | `npm run tool-conventions:check` | Tool modules changed.                                                                                            |
| E2E plan                      | `npm run test:e2e:plan`          | Any app, widget, shared package or test change that needs affected suites.                                       |

## Scope checks

### Widget remotes

- Run `npx nx run-many -t lint,build -p widgets-<name>,showcase --skip-nx-cache`.
- Include `widget-kit-<domain>` when the widget uses a shared widget component.
- Run `npx nx run widgets-<name>:e2e` when the widget owns widget-local Playwright tests.
- When stories or mocks changed, run `npx nx run design-system:storybook`, `npx nx run design-system:build-storybook` and `npm run test:deploy-storybook`.
- When dialog, mobile or shell integration changed, run the matching root specs such as `tests/shell/widget-dialogs.spec.ts` or `tests/shell/mobile.spec.ts`.
- Run `npm run stop:local` before showcase Playwright runs when backend, seeds, release fixtures or widget inventory changed.

### App and workspace changes

- Run `npx nx run projects:check`, `npm run test:e2e:plan` and targeted Playwright specs.
- Run `npm run test:visual -- tests/interop/interop.spec.ts` when app seeds, release fixtures or shared packages change the interop or shell surface.
- Run `npx nx run local-backend:test` when seeds, access rules, policies or fixtures changed.
- Run `npm run test:visual` for visual or layout changes.
- Reset local state after seed, policy or fixture changes.
- Run `npm run stop:local` before showcase Playwright runs when backend, seeds, fixtures or widget inventory changed.

### Shared widget-kit packages

- Run `npm run lint:styles`, `npx nx run projects:check`, and lint and build the package, its consuming widgets and showcase.
- Run the project record's `consumerValidation` commands and `consumerSuites` for every supported consumer when applicable.
- Run `npm run storybook:docs:check` when widget-kit stories, docs headings or runtime imports change.
- Run `npx nx run design-system:storybook`, `npx nx run design-system:build-storybook` and `npm run test:deploy-storybook` when shared stories or components changed.
- Run visual tests for visual changes.
- Run `npm run test:visual -- tests/interop/interop.spec.ts` when the package changes interop, host or shell behavior.

### Design system packages

- Run token generation checks when tokens changed: `npx nx run design-system-tokens:generate` and `npx nx run design-system-tokens:check-generated`.
- Run `npm run lint:styles`, `npx nx run-many -t lint`, `npx nx run-many -t build --skip-nx-cache` when the change is broad, or targeted lint and build for the package, its consumers and showcase.
- Run `npx nx run design-system:storybook` and `npx nx run design-system:build-storybook`; run `npm run test:deploy-storybook` for story changes.
- Run `npm run test:visual` for visual changes and update snapshots only for reviewed intentional differences.

### Domain and mock services

- Run targeted lint and build for the service and its consumers, including showcase when used.
- Run `npx nx run projects:check` and `npx nx run releases:check` when service ownership, release compatibility or package metadata changed.
- Run `npx nx run local-backend:test` when fixtures, policies or app seeds changed.
- Run affected widget or showcase specs that exercise the service.
- Run `npm run test:visual -- tests/interop/interop.spec.ts` when release fixtures or seeds referenced by seeded apps change.

### Interop and host commands

- Run `npx nx build interop`, `npx nx run interop:check-docs` and `npx nx run projects:check`.
- Run affected interop specs such as `npm run test:visual -- tests/interop/interop.spec.ts` and visual tests when labels or layout changed.
- Run targeted showcase lint and build when the host adapter changed.

### Tooling

- Run `npm run test:tools`, `npm run tool-conventions:check` and `npm run docs:check` when tool docs or commands changed.
- Run affected Nx test targets and `npm run test:e2e:plan` when tooling selects tests.

### Documentation only

- Run `npm run docs:check`.
- Run `npx nx run interop:check-docs` when interop docs changed.
- Do not require app builds or E2E when only docs or skill files changed.

### Host changes

- Run `npx nx run-many -t lint,build -p showcase --skip-nx-cache`.
- Run `npm run storybook:docs:check` and `npm run test:tools` when showcase component stories, story fixtures/providers or story exemptions changed, and run the Storybook build and deployed Storybook checks when showcase stories changed.
- Run affected root specs from `docs/testing.md`, including shell, mobile, catalog, dialog, interop, lifecycle or visual suites as appropriate.
- Run `npx nx run interop:check-docs` when host commands or interop docs change.
- Run `npx nx run projects:check` when app seeds, ownership tags or shared package records change.
- Run `npx nx run local-backend:test` when fixtures or policies change.

## Expensive checks

Ask before running:

- Full workspace `npx nx run-many -t lint` or `build`.
- `npx nx run design-system:build-storybook` and `npm run test:deploy-storybook`.
- `npm run test:visual`, `npm run test:visual:update` or full `npm run test:e2e:affected`.
- Release, deployment or nightly suites.

## Check results

- A failing required check is a blocker.
- A required check that could not run is unverified and caps its dimension at 8.
- Record skipped checks with the exact follow-up command and reason.
- Treat console errors and warnings as failures when the owning instructions say so.
- Do not claim a check passed without the command result or documented user-provided evidence.
