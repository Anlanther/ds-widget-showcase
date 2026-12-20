# ADR 0033: Keep Widget-Local Tests in Widget Remotes

## Status

Accepted

## Date

2026-12-20

## Scope

- `widget`
- `showcase`
- `tests`

## Context

The root `tests/` Playwright suite covers showcase-level flows: authentication, the apps directory, workspaces, host commands, notifications, visual baselines, and interactions between widgets.
The Core Grid spec in `tests/core-grid.spec.ts` also held two tests that navigated directly to the widget's standalone remote preview and tested only widget-local editing and server paging.
The Showcase Console spec similarly held one standalone remote preview test.
Those widget tests do not exercise the host, an app, a workspace, or a second widget, and the root Playwright config starts the local backend, showcase, and every widget dev server for them.
The team asked to reserve root `tests/` for E2E tests such as interactions between widgets within an app or workspace, and to keep widget tests inside the widget app instead.

## Decision

Keep widget-local tests with the widget remote and keep showcase-level E2E flows in the root `tests/` folder.

- **Root `tests/`** - Holds showcase-level E2E tests only: cross-widget messaging, host commands, apps and workspaces, backend-backed host state, navigation, notifications, visual baselines, and flows that combine multiple widgets or the host with widgets.
- **Widget tests** - Put widget-local tests under `apps/widgets/<name>/tests/`, such as standalone preview rendering, local editing, local validation, server paging, theming, and AG Grid diagnostics.
- **Widget Playwright config** - Each widget with tests has an app-local `apps/widgets/<name>/playwright.config.ts` whose `testDir` is `./tests`, which starts only the local widget gateway and that widget dev server and targets the standalone preview through `http://localhost:4300/widgets/<container>/`.
- **Nx target** - Add an `e2e` target to the widget `project.json` that runs the widget Playwright config, so widget tests run with `npx nx run widgets-<name>:e2e`.
- **Root E2E script** - The root `playwright.config.ts` continues to run only `./tests` and starts the host stack for workspace E2E flows.
- **Core Grid split** - Keep editing, validation, bulk save, server paging, and AG Grid diagnostics tests in `apps/widgets/core-grid/tests/core-grid.spec.ts`; keep Orders app opening, per-placement persistence, action broadcast to the message logger, widget removal, and grid-state pruning in `tests/core-grid.spec.ts`.
- **Showcase Console split** - Keep the standalone disconnected-preview test in `apps/widgets/showcase-console/tests/showcase-console.spec.ts`; keep host command, app/workspace navigation, and notification flows in `tests/showcase-console.spec.ts`.
- **Standardize** - Encode the test placement rule in the `widget-manager` skill and widget-specific docs.

## Alternatives considered

- **Keep all Playwright tests in root `tests/`** - rejected because widget-local tests are mixed with showcase E2E flows, require the full host and all remotes, and blur ownership between a widget remote and the showcase application.
- **Use unit tests inside widget `src/app/`** - rejected because the workspace has no unit test runner configured and these widget behaviors need a real browser for AG Grid layout, editing, pagination, and console diagnostics.
- **Put widget tests in a shared root folder per widget** - rejected because the tests belong to the widget remote and should move, build, and run with the widget app rather than the showcase host.

## Consequences

- Root `tests/` stays focused on E2E scenarios that involve the host, apps, workspaces, or widget-to-widget behavior.
- Widget tests are owned by their widget app, run with only the gateway and selected widget dev server, and use `npx nx run widgets-<name>:e2e`.
- Test names can be simpler and self-contained within each widget app without depending on root fixtures or page objects.
- Root E2E coverage still verifies Core Grid and Showcase Console placement and interaction through showcase.

## References

- [playwright.config.ts](../../playwright.config.ts)
- [Core Grid widget tests](../../apps/widgets/core-grid/tests/core-grid.spec.ts)
- [Core Grid workspace E2E tests](../../tests/core-grid.spec.ts)
- [Showcase Console widget tests](../../apps/widgets/showcase-console/tests/showcase-console.spec.ts)
- [ADR 0032: Standardize Widget Remote Folder Structure](./0032-standardize-widget-remote-folder-structure.md)
- [widget-manager skill](../../.agents/skills/widget-manager/SKILL.md)
