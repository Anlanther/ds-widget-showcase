# Showcase Project Reference

This document describes the showcase host application package, its runtime configuration, seeded apps, feature layout, and key paths.
Module Federation host behavior lives in [module-federation.md](./module-federation.md), local widget development in [module-federation-local.md](./module-federation-local.md), shell tabs and the Apps page in [apps-directory.md](./apps-directory.md), state in [state-management.md](./state-management.md), and workspace widgets in [workspace-widgets.md](./workspace-widgets.md).

## showcase

`showcase` is an Angular Module Federation host application in `apps/showcase` that consumes components from the design system packages and loads widget remotes at runtime.
`npx nx run showcase:local` starts only showcase on port `4200`, proxies `/api` to the local backend, and points its manifest proxy at the local widget gateway; run the backend with `npx nx run local-backend:serve`, the gateway with `npx nx run local-widget-host:serve`, and selected widget dev servers with `npx nx run local-widget-host:serve-widgets --widgets=<names>`.
`apps/showcase/src/main.ts` loads runtime configuration through `src/app/core/config/runtime-config.ts`, fetches the configured remote manifest (by default `apps/showcase/public/module-federation.manifest.json`) through `src/app/core/federation/remote-manifest.ts`, and registers the remotes with `@module-federation/enhanced/runtime` before bootstrapping.
When runtime configuration sets `catalogueUrl`, the host skips the development manifest and `WidgetCatalog` loads data-only entries, remote registrations and a pinned `catalogueRevision` from the deployed catalogue instead, restricting remote origins with `allowedRemoteOrigins`.
`apps/showcase/public/runtime-config.json` overrides the manifest URL, optional catalogue URL, allowed remote origins, API base URL, auth mode, and hash routing per environment.
During local serving, [rspack.config.ts](../rspack.config.ts) serves `/runtime-config.json` through [local-runtime-config.ts](../../../tools/local-dev/local-runtime-config.ts) with the package version, working-tree git commit, and dev-server start time merged in without editing the checked-in file.
`WidgetCatalog` discovers widget metadata from each manifest remote's `./Metadata` expose at runtime, or reads deployed catalogue metadata directly without executing `./Metadata`; the workbench resolves widget types through that catalog, loads `./Widget` through `RemoteWidgetLoader`, models loading with `resource()`, and renders it through `NgComponentOutlet`, with disabled catalogue entries rendering the `widget-unavailable` placeholder.
The host passes the shared host contract from `@shared-state/shared-state` as the single `host` input, can seed non-persisted widget state from `@testing-utils/testing-utils` when fixtures exist, hydrates persisted widget state through `WidgetStateStore`, and handles widget actions in `WorkspacePage`.
The app signs in through a simulated OAuth PKCE flow backed by the local backend, then shows the permanent Apps tab, admin-only Compositions and Lifecycle tabs, a combined Apps page with Directory and My apps views, closable app tabs opened from app cards at kebab-case app routes, and a user menu with session role and group entries, token library, light and dark mode, component size, and logout controls.
The app editor uses a controlled category select backed by `GET /api/app-categories`, and app cards resolve their category accent line through the route-scoped `AppCategoriesStore` with neutral fallback.
The admin-only Compositions tab hosts composition authoring with catalogue search, placement and required-link editing, versioned import and export, and publish-time validation; see [compositions.md](./compositions.md).
All seeded apps live under reviewed `configuration/apps/<slug>/app.json` definitions and load into the shared app catalog with explicit project owners and workspaces: `Interopability Test` hosts the messaging widgets, `Console Lab` demonstrates admin-only host commands, access-policy editing, navigation lock, notifications, and app channels, `Orders` hosts `core-grid` and `core-chart`, and `AI Chat` hosts the streaming `core-chat` assistant widget.
The same configuration directory includes the pilot apps, the trading execution example, and the workflow apps `Research Task Routing`, `Client Reporting`, `Operational Risk`, `Regulatory Filings`, `Finance Ledger`, `Treasury Operations`, `People Rewards`, `Data Catalog`, `Analytics Workbench` and `Case Management`, with optional matching `composition.json` fixtures for shared compositions and publications.
See [launch-gates.md](../../../configuration/docs/launch-gates.md) for the onboarding owners and workflow table.
Each workspace renders a resizable, collapsible sidebar beside an angular-gridster2 grid with drag and resize, a floating widget menu, editor dialogs, and keep-alive tabs and workspaces so widgets keep local state and channel subscriptions while hidden.
Below `lg`, the workbench uses a drawer sidebar, a fixed-height stacked widget feed with full-width cards and move up and down controls, a docked widget menu, and safe-area shell padding for mobile viewports.
Roles and capabilities gate widget management, app and workspace catalog management, and app channel switching, while effective access decisions mark apps and widgets visible, locked, or hidden.
OAuth sessions, the shared app and workspace catalog, design system preferences, workspace widgets, favourite app IDs, app channel selections, and generic widget state snapshots are stored in the local backend and loaded through `HttpClient` instead of `localStorage`; only the transient PKCE request lives in `sessionStorage`.
Source is organized into app-wide infrastructure under `src/app/core/` (`auth/`, `backend/`, `config/`, `federation/`, `host/`, `state/`, `utils/`), the application shell under `src/app/shell/`, and peer feature areas under `src/app/features/apps/`, `src/app/features/auth/`, `src/app/features/compositions/`, and `src/app/features/workbench/` with `components/`, `constants/`, `models/`, `services/`, and `state/` folders where needed.
Shared feature state lives in `src/app/features/<feature>/state/` with the `.store.ts` suffix, shell navigation state lives in `src/app/shell/state/shell-navigation.store.ts`, and component-local state stays in the component.

Key paths:

- `apps/showcase/src/index.html` - viewport meta with `viewport-fit=cover` and `interactive-widget=resizes-content`.
- `apps/showcase/src/main.ts` - loads runtime configuration, fetches the configured remote manifest in preview mode, and starts the host.
- `apps/showcase/src/bootstrap.ts` - bootstraps the Angular host application.
- `apps/showcase/public/module-federation.manifest.json` - generated local development manifest written from the widget inventory; regenerate with `npx nx run local-widget-host:sync-manifest` and do not edit by hand.
- `apps/showcase/public/runtime-config.json` - runtime defaults for the manifest URL, API base URL, auth mode, and hash routing.
- `apps/showcase/module-federation.config.ts` and `rspack.config.ts` - host federation config using the shared runtime and the local runtime-config metadata middleware.
- `apps/showcase/src/app/app.routes.ts` and `app.config.ts` - route guards, route-scoped stores, host bridge registration, HTTP client, and default design system configuration.
- `apps/showcase/src/app/core/config/runtime-config.ts` and `api-base-url.interceptor.ts` - runtime configuration loading and API base URL resolution and interception.
- `apps/showcase/src/app/core/federation/remote-manifest.ts` - cached fetch of the configured manifest and remote registration.
- `apps/showcase/src/app/core/federation/widget-catalog.ts` - runtime widget metadata discovery from manifest remotes or the deployed catalogue.
- `apps/showcase/src/app/core/federation/widget-remote.constants.ts` - expose names for widget components and metadata.
- `apps/showcase/src/app/features/compositions/` - composition authoring page, editor, catalogue search, import and export dialogs, models, persistence and route store.
- `apps/showcase/src/app/features/workbench/services/remote-widget-loader.ts` - caches remote component promises per widget type and allows retries.
- `apps/showcase/src/app/core/auth/auth.guard.ts`, `features/auth/`, and `core/backend/oauth-api.ts` - OAuth guard, authorize and callback pages, and validated OAuth HTTP requests.
- `apps/showcase/src/app/core/state/auth.service.ts` and `access.service.ts` - session validation, sign-in and logout, and effective access state.
- `apps/showcase/src/app/core/host/showcase-host-bridge.ts` - host command handler for app opening, navigation lock, and notifications.
- `apps/showcase/src/app/core/state/design-system-preferences.ts` and `design-system-preferences.service.ts` - validated design system preferences loaded from and saved to `/api/me/preferences`.
- `apps/showcase/src/app/core/state/widget-state.persistence.ts` and `widget-state.store.ts` - `/api/me/widget-state` persistence helper and host store that connects, hydrates, saves, resets, and prunes widget state.
- `apps/showcase/src/app/core/state/navigation-lock.service.ts` and `notification-center.service.ts` - session navigation lock and notification center state.
- `apps/showcase/src/app/shell/shell.ts`, `shell/state/shell-navigation.store.ts`, `shell/components/shell-tabs/shell-tabs.ts`, `shell/components/shell-user-menu/shell-user-menu.ts`, and `shell/components/shell-app-tab/shell-app-tab.ts` - application shell composition, tab strip, user menu, keep-alive app tab panel, open app ID state, derived tabs, app opening, URL reconciliation, navigation lock checks, catalog cleanup, and snackbar feedback.
- `apps/showcase/src/app/shell/constants/shell-tabs.constants.ts`, `shell/models/shell-tab.model.ts`, and `shell/services/shell-route.service.ts` - fixed tab descriptors, app tab types and conversion, route parsing, active-route matching, and canonical paths.
- `apps/showcase/src/app/shell/state/shell-catalog-snapshot.ts`, `core/state/app-identity.ts`, and `shell/services/showcase-debug-bridge.service.ts` - catalog ID diffs, stable app and workspace IDs, and the dev-only `__showcase` console bridge.
- `apps/showcase/src/app/shell/components/notification-center/` - notification bell `ds-popover` wrapper, panel, and unread state UI.
- `apps/showcase/src/app/features/apps/` - combined Apps page, Directory and My apps views, app cards, app editor dialog, catalog model, app catalog store and persistence, app category registry model and route-scoped store and persistence, and user app favourites store and persistence.
- `apps/showcase/src/app/features/workbench/workspace-page.ts` - active workspace tab page, workspace selection, and widget handlers.
- `apps/showcase/src/app/features/workbench/components/` - workspace sidebar, channel selector, workspace grid, remote widget, widget dialog host and card, widget menu, and widget and workspace editor dialogs.
- `apps/showcase/src/app/features/workbench/state/` - workbench, widget layout, workspace selection, workspace sidebar, app channel, and widget dialog stores and persistence.

- `apps/showcase/src/app/features/workbench/models/workbench.model.ts` - tab, workspace, widget instance, editor, and seed types.
- `apps/showcase/proxy.local.config.cjs` and `apps/showcase/rspack.config.ts` - local manifest and `/api` proxy used by `showcase:local`.
- `apps/showcase/src/app/core/federation/deployed-widget-catalogue.ts` - data-only deployed catalogue snapshot parser and validation.
- `tools/releases` - release descriptor, pointer, catalogue and immutable asset validation and publication tooling; see [widget-release-model.md](../../../configuration/docs/widget-release-model.md).
- `apps/showcase/docs/index.md` - package docs index, including state management, Module Federation host setup, runtime configuration, top bar controls, auth, host commands, app channels, and workspace behavior.
- `tests/shell/mobile.spec.ts` - Playwright coverage for phone portrait and landscape shell, compact workbench, dialogs, and menus.
- `tests/shell/widget-dialogs.spec.ts` - Playwright coverage for host-owned widget dialogs, resizing, maximize behavior, cleanup, and mobile bottom sheets.

The application build uses Rspack through `@nx/angular-rspack` and `@nx/rspack/plugin` inferred targets, and writes output to `dist/apps/showcase/browser`.
