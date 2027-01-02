# App Directory and Tabs

Showcase opens every app in a closable tab beside two fixed tabs.
This document covers the shell tabs, the Apps Directory view, app cards, app opening, and routes.
Admin app creation, editing, and deletion live in [app-management.md](./app-management.md), and favourites and suggested apps live in [my-apps.md](./my-apps.md).

## Fixed tabs

| Tab       | Route               | Visible to                             |
| --------- | ------------------- | -------------------------------------- |
| Apps      | `/apps`             | Every signed-in role; the fallback tab |
| Lifecycle | `/widget-lifecycle` | Workspace admins only                  |

- `APPS_TAB_ID` and `WIDGET_LIFECYCLE_TAB_ID` in [shell-tabs.constants.ts](../src/app/shell/constants/shell-tabs.constants.ts) identify the fixed tabs; `SHELL_FIXED_TABS` is the single descriptor source for their ids, page kinds, route segments, labels, and icons, and `isAdminOnlyTab()` marks the admin-only tabs.
- [ShellTabs](../src/app/shell/components/shell-tabs/shell-tabs.ts) renders the fixed descriptors first with no close button and appends open app tabs with `closable: true`.
- Fixed tabs use the `fixed` tab group and workspace tabs use the `workspaces` group, so `ds-tabs` draws a divider between the two.
- `Lifecycle` requires `AccessService.isWorkspaceAdmin()`; app and workspace access policies are edited from the app card and edit app dialog, and the Lifecycle page is documented in [widget-lifecycle.md](./widget-lifecycle.md).
- The Apps tab hosts [apps-page.ts](../src/app/features/apps/apps-page.ts), which renders secondary `ds-tabs` for the Directory and My apps views and keeps both views mounted with `hidden` and `inert`.
- The Apps page and its views render without the workspace sidebar, and their main region scrolls independently of grid views.

## Tab bar behavior

- [shell-navigation.store.ts](../src/app/shell/state/shell-navigation.store.ts) owns navigation intents, URL synchronization, and catalog reconciliation, while [shell-navigation.state.ts](../src/app/shell/state/shell-navigation.state.ts) owns the ordered open app IDs and the active tab and derives `openTabs` from `AppCatalogStore.cards()`, so catalog label, icon, badge, slug, and workspace changes apply without copying catalog records into tab state.
- Non-admin sessions receive only the Apps tab; `selectTab()` rejects admin-only tab ids for non-admins, direct `/widget-lifecycle` visits redirect to `/apps`, and the active tab is reconciled when admin state changes.
- Closing a workspace tab removes its app ID from the open list; when the closed tab was active, the next remaining tab is activated, or the previous one when closing the last tab, falling back to Apps when no workspace tabs remain.
- Open app tabs stay mounted and hidden rather than destroyed when another tab is active, so their widgets keep local state and app channel subscriptions; closing a tab destroys its workspace page.
- While `NavigationLockService` is locked, tab selection, app opening, and closing the active tab are blocked; see [host-commands.md](./host-commands.md).
- The route and catalog synchronization effects wait for `AppCatalogStore.loaded()` before applying the initial route and cleaning up removed catalog state, so catalog-backed slugs and tabs resolve after the shared catalog loads.
- [shell-tab-reconciliation.ts](../src/app/shell/state/shell-tab-reconciliation.ts) plans tab removal and fallback selection, [shell-navigation-access.ts](../src/app/shell/state/shell-navigation-access.ts) maps access decisions to tab and target failures, and [shell-catalog-sync.ts](../src/app/shell/state/shell-catalog-sync.ts) prunes removed workspace and app state and ensures workspace widgets.

## Showcase feature layout

[shell.ts](../src/app/shell/shell.ts) composes the tab strip, user menu, notification center, and keep-alive workspace panels, and delegates navigation state to [shell-navigation.store.ts](../src/app/shell/state/shell-navigation.store.ts).
The shell composes `features/apps`, `features/widget-lifecycle`, and `features/workbench` as peer features, so fixed pages are not nested inside the workbench; the shared access editor dialog remains under `features/access`.

## App catalog

- Apps and workspaces are shared backend catalog data owned by [tools/local-backend](../../../tools/local-backend/docs/local-backend.md) and loaded through [app-catalog.store.ts](../src/app/features/apps/state/app-catalog/app-catalog.store.ts); see [ADR 0007](../../../docs/adr/0007-state-persistence-auth-and-app-catalog.md).
- The backend seeds catalog apps from reviewed `configuration/apps/<slug>/app.json` definitions through [app-catalog.seed.mjs](../../../tools/local-backend/catalog/seed.mjs) with the slug as the app ID, and admins create apps with generated UUID IDs.
- Each catalog app owns one or more workspaces with a stable key, label, icon, description, optional badge, layout mode (`fit` or `scroll`), and widget type list.
- `WidgetCatalog` supplies widget metadata for placement in workspaces, not app cards.
- Reviewed app seeds under `configuration/apps/<slug>/app.json` declare `ownerProjectId` and their workspaces; see [launch-gates.md](../../../configuration/docs/launch-gates.md).

| Seeded app       | Slug             | Workspace keys                                                 | Widget types                                                                                                                                      |
| ---------------- | ---------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core-dashboard` | `core-dashboard` | `widget-showcase-interactions`, `typical-dashboard`, `ai-demo` | `showcase-console`, `send-message`, `receive-message`, `message-logger`, `core-filter`, `grid-demo`, `chart-demo`, `ai-chat-demo`, `core-doc-viewer` |

Hidden apps are filtered out by `GET /api/apps` and filtered again in the Directory and My apps views, locked apps stay visible as disabled cards with a lock reason, read-only apps stay openable with a read-only indicator, and apps with every workspace hidden are omitted; see [auth-and-access.md](./auth-and-access.md).

## Search and discovery

- The directory toolbar provides full-text search, category chips, and a multi-select tag filter.
- Search matches app name, description, category, and tags case-insensitively.
- Category chips filter by app `category`, and every selected tag must match one of the app's tags.
- The summary updates with the filtered count, and Clear filters resets the search, category, and tag selections when filters are active.
- The page shows empty app and empty filter-result states.

## App cards

- Each app renders through the shared [app-card.ts](../src/app/features/apps/components/app-card/app-card.ts) component inside an interactive `ds-card` with the icon and tone on the trailing header side, the name as heading, the description as subheading, and `data-test="app-card-<slug>"`.
- The card click emits `open` with the accessible label `Open <app name>`, or `<app name> is locked` when locked; locked cards are disabled and show the lock reason, and suggested cards show a reason line.
- Tags render as a single-line truncated row of outline badges with a tooltip listing every tag, and clicking that row opens the app.
- The footer leads with the favourite star toggle and the category badge to its right, followed by edit and delete actions for admins when the card is editable or removable.
- The favourite, edit, and delete controls sit inside the card chrome and stay independently clickable without opening the app.
- A decorative top accent line resolves from the app category through the route-scoped `AppCategoriesStore`; unknown categories fall back to the neutral accent while the category badge keeps the text.
- Cards use `ds-card` fill sizing to stretch to equal-height rows in a responsive auto-fill grid; on mobile cards fill the available width, the search, tag filter, and toolbar stack below `md`, and card actions use touch-sized hit areas.

## Opening apps and routes

- [app-card.model.ts](../src/app/features/apps/models/app-card.model.ts) converts each `CatalogApp` from [catalog-app.model.ts](../src/app/features/apps/models/catalog-app.model.ts) into an `AppCardItem` carrying the server-assigned `slug` and workspace definitions.
- The backend generates unique kebab-case slugs with `uniqueSlug()` and slugs stay stable when an app is renamed.
- Card `open` events flow from [AppsDirectory](../src/app/features/apps/apps-directory.ts) and [MyApps](../src/app/features/apps/my-apps.ts) through [AppsPage](../src/app/features/apps/apps-page.ts) to [shell.ts](../src/app/shell/shell.ts), where `onOpenApp()` calls `ShellNavigationStore.openApp()`.
- `openApp()` resolves the catalog card, records the app ID, activates an existing tab instead of duplicating it, and derives a closable tab keyed with the `app:` prefix from [app-identity.ts](../src/app/core/state/app-identity.ts) and [shell-tab.model.ts](../src/app/shell/models/shell-tab.model.ts).
- The tab contains one workspace per catalog workspace definition, with IDs of the form `app:<appId>:<workspaceKey>` and the workspace `key` preserved on `WorkspaceConfig`; the backend creates a default workspace for new apps and rejects deletion of the last one.
- The shell ensures each configured widget type per workspace through `WorkbenchStore.ensureWidgetFromDefinition()` after widget catalog metadata and persisted workspace widgets are ready.
- Catalog cleanup removes workspace widget layouts, persisted widget state, and workspace selections for removed workspaces, and removes app channel selections for deleted apps.
- The shell app route lookup and `openApp()` consult `AccessService`, so direct URLs and host commands reject hidden and locked apps; hidden apps are omitted from the catalog response and are not addressable.

[shell-route.service.ts](../src/app/shell/services/shell-route.service.ts) parses the browser URL and maps tabs back to canonical paths, and the shell listens to `NavigationEnd`, keeps the URL in sync when tabs change, open, or close, and uses one wildcard route in [app.routes.ts](../src/app/app.routes.ts) so the shell and its open tabs survive navigation.

| Path                  | Result                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------- |
| `/`                   | Redirects to `/apps`, the canonical start page                                               |
| `/apps`               | Apps Directory view                                                                          |
| `/apps/directory`     | Canonicalizes to `/apps`                                                                     |
| `/apps/my-apps`       | My apps view                                                                                 |
| `/my-apps`            | Compatibility alias that canonicalizes to `/apps/my-apps`                                    |
| `/widget-lifecycle`   | Fixed admin-only page; non-admins are redirected to `/apps`                                  |
| `/workspaces/<tabId>` | Activates the matching open workspace tab                                                    |
| `/<kebab-app-name>`   | Opens or activates the app matching the stable catalog `slug`, for example `/core-dashboard` |
| Unknown path or slug  | Redirects to `/apps`                                                                         |

## Related code

- [apps-page.ts](../src/app/features/apps/apps-page.ts) with its `.html` and `.scss`, and [apps-directory.ts](../src/app/features/apps/apps-directory.ts) with its `.html` and `.scss` - Apps tab host, secondary tabs, keep-alive view panels, filters, counts, and empty states.
- [app-card.ts](../src/app/features/apps/components/app-card/app-card.ts) and [app-card.html](../src/app/features/apps/components/app-card/app-card.html) - shared app card, lock and reason lines, tags, footer, and `app-card-*` test IDs.
- [catalog-app.model.ts](../src/app/features/apps/models/catalog-app.model.ts), [app-card.model.ts](../src/app/features/apps/models/app-card.model.ts), and [apps-view.model.ts](../src/app/features/apps/models/apps-view.model.ts) - catalog, card conversion, editor, and view-state models.
- [shell.ts](../src/app/shell/shell.ts), [shell.html](../src/app/shell/shell.html), [shell-app-tab.ts](../src/app/shell/components/shell-app-tab/shell-app-tab.ts), and [shell-catalog-snapshot.ts](../src/app/shell/state/shell-catalog-snapshot.ts) - shell composition, keep-alive panel, and catalog ID diffs.
- [shell-navigation.store.ts](../src/app/shell/state/shell-navigation.store.ts), [shell-navigation.state.ts](../src/app/shell/state/shell-navigation.state.ts), [shell-navigation-access.ts](../src/app/shell/state/shell-navigation-access.ts), [shell-navigation.model.ts](../src/app/shell/state/shell-navigation.model.ts), [shell-tab-reconciliation.ts](../src/app/shell/state/shell-tab-reconciliation.ts), and [shell-catalog-sync.ts](../src/app/shell/state/shell-catalog-sync.ts) - navigation intents, tab state, access failures, tab reconciliation, and catalog cleanup and widget ensuring.
- [shell-tabs.constants.ts](../src/app/shell/constants/shell-tabs.constants.ts), [shell-tab.model.ts](../src/app/shell/models/shell-tab.model.ts), [app-identity.ts](../src/app/core/state/app-identity.ts), and [app.routes.ts](../src/app/app.routes.ts) - fixed tab descriptors, tab types, stable IDs, and shell routes.
- [tabs.ts](../../../libs/design-system/navigation/src/lib/tabs/tabs.ts) - `closable`, `group` divider, and `tabClose` support.
- [local-backend.md](../../../tools/local-backend/docs/local-backend.md), [auth-and-access.md](./auth-and-access.md), [workspace-widgets.md](./workspace-widgets.md), and [state-management.md](./state-management.md) - catalog endpoints and seeding, access filtering, workspace actions, and state ownership.
