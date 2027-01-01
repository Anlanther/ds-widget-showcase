# Shell and Apps

Use this reference when changing the showcase shell, global chrome, routes, tabs, app catalog pages, top bar, notifications, or host-side admin features.
Read the matching documents listed in `apps/showcase/docs/index.md` before editing; this file routes to them instead of restating them.

## Surfaces and key paths

| Surface | Read first | Key paths |
| --- | --- | --- |
| Shell composition, fixed tabs, app tabs and navigation | `apps/showcase/docs/apps-directory.md`, `apps/showcase/docs/showcase-project.md` | `apps/showcase/src/app/app.*`, `app.routes.ts`, `app.config.ts`, `src/app/shell/**` |
| Shell navigation, URL reconciliation and tab state | `apps/showcase/docs/host-commands.md`, `apps/showcase/docs/apps-directory.md`, ADR 0006, ADR 0011 | `src/app/shell/state/shell-navigation.store.ts`, `shell-navigation.state.ts`, `shell-catalog-sync.ts`, `shell/services/shell-route.service.ts` |
| Apps Directory, My apps and app cards | `apps/showcase/docs/apps-directory.md`, `apps/showcase/docs/my-apps.md`, `apps/showcase/docs/app-management.md` | `src/app/features/apps/**` |
| Top bar, user menu, notifications and global chrome | `apps/showcase/docs/top-bar-controls.md`, `apps/showcase/docs/host-commands.md` | `src/app/shell/components/shell-user-menu/**`, `shell/components/notification-center/**` |
| Access and lifecycle admin tab surfaces | `apps/showcase/docs/auth-and-access.md`, `apps/showcase/docs/access-rules.md`, `apps/showcase/docs/widget-lifecycle.md` | `src/app/shell/**`, `src/app/features/access/**` when present, `src/app/features/widget-lifecycle/**` |
| Workspace shell and compact mobile framing | `apps/showcase/docs/workspace-sidebar.md`, `apps/showcase/docs/workspace-compact-mobile.md`, `.github/instructions/mobile-instructions.md` | `src/app/features/workbench/workspace-page.ts` and host shell components; coordinate widget behavior with `widget-manager` |

## Change checklist

- Keep routes, tab IDs, route paths and URL reconciliation stable unless the approved request includes a migration.
- Gate admin tabs, routes and controls through `AccessService` capability signals and backend decisions; do not add hardcoded role or group names.
- Keep the fixed tabs, app tabs and route redirects aligned with ADR 0011 and `apps/showcase/docs/apps-directory.md`.
- Keep open app tabs and workspaces mounted while they stay open when hidden; preserve intended keep-alive behavior and document any lifecycle change.
- Keep app and workspace mutations on the shared catalog endpoints, revision-checked stores and capability-gated intent methods; do not add static app or workspace definitions to the host.
- Use existing top bar, user menu, notification and popover patterns before creating new chrome.
- Verify compact mobile behavior below `lg`, focus and keyboard behavior, accessible names and touch targets when shell or chrome changes.
- Update or add root Playwright coverage for the touched flow, using `npm run test:e2e:plan` and the suites under `tests/shell/`, `tests/catalog/` and `tests/widgets/`.
- Update the matching `apps/showcase/docs/` document and `apps/showcase/docs/index.md` through `doc-manager`.

## Coordination

- `app-creator` owns app seed definitions, workspace composition, permission mapping and the GAP register.
- `widget-manager` owns widget remotes and per-widget workbench presentation.
- `access-manager` owns access models, auth, policies and capabilities.
- `state-management` owns stores, persistence and logout reset patterns.
- `styling-manager` owns shared SCSS and styling rules; `ds-manager` owns design system primitives.
