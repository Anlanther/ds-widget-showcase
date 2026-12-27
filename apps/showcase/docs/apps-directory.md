# App Directory and Tabs

Showcase exposes three fixed tabs in the top `ds-tab-bar`: Apps, Compositions and Lifecycle.
The Apps tab is visible to every signed-in role and is the fallback tab.
The Compositions and Lifecycle tabs are visible and selectable only when `AccessService.isWorkspaceAdmin()` is true.
The fixed tabs stay first in the tab bar when visible and have no close button.
The Apps tab hosts the combined [apps-page.ts](../src/app/features/apps/apps-page.ts) page with secondary `ds-tabs` for the Directory and My apps views.
The admin-only Compositions tab hosts composition authoring and is documented in [compositions.md](./compositions.md).
The admin-only Lifecycle tab hosts widget governance and usage review and is documented in [widget-lifecycle.md](./widget-lifecycle.md).
[apps-directory.ts](../src/app/features/apps/apps-directory.ts) owns the search, category, and tag filters and renders every available app as a card with a name, description, tags, category, icon, category accent line, and footer label.
Apps and workspaces are shared backend catalog data owned by [tools/local-backend](../../../tools/local-backend/docs/local-backend.md) and loaded through [app-catalog.store.ts](../src/app/features/apps/state/app-catalog/app-catalog.store.ts); see [ADR 0007](../../../docs/adr/0007-state-persistence-auth-and-app-catalog.md).
The backend seeds built-in apps from [app-catalog.seed.mjs](../../../tools/local-backend/catalog/app-catalog.seed.mjs) with IDs `builtin:interopability-test`, `builtin:console-lab`, `builtin:orders`, and `builtin:ai-chat`, and admins create managed apps with IDs `managed:<uuid>`.
Each catalog app owns one or more workspaces with a stable key, label, icon, description, optional badge, layout mode (`fit` or `scroll`), and widget type list.
`WidgetCatalog` supplies widget metadata for placement in workspaces, not app cards.
The seeded `Interopability Test` app places `send-message`, `receive-message`, and `message-logger` together in one workspace.
The seeded `Console Lab` app declares `Console` and `Activity` workspaces, automatically placing `showcase-console` in `Console` and the messaging widgets in `Activity`.
The seeded `Orders` app declares an `Orders` workspace that automatically places `core-grid` and `core-chart`, demonstrating the shared AG Grid toolkit beside the shared Highcharts toolkit with persisted widget state.
The seeded `AI Chat` app declares an `Assistant` workspace that automatically places `core-chat`, demonstrating the mock streaming assistant and shared chat components.
Reviewed app seeds under `configuration/apps/<workflow-id>/app.json` add the pilot apps and workflow apps such as `Operational Risk`, `Analytics Workbench` and `Case Management` to the same catalog; see [launch-gates.md](../../../configuration/docs/launch-gates.md).
Clicking an app card opens the app in a closable workspace tab, and opening an app whose tab is already open activates that tab.
Hidden apps are filtered out by `GET /api/apps` and filtered again in the Apps Directory and My apps views, while locked apps stay visible as disabled cards with a lock reason; see [auth-and-access.md](./auth-and-access.md).

## Showcase feature layout

[shell.ts](../src/app/shell/shell.ts) is the application shell: it composes [ShellTabs](../src/app/shell/components/shell-tabs/shell-tabs.ts), [ShellUserMenu](../src/app/shell/components/shell-user-menu/shell-user-menu.ts), and [ShellAppTab](../src/app/shell/components/shell-app-tab/shell-app-tab.ts), and delegates to [shell-navigation.store.ts](../src/app/shell/state/shell-navigation.store.ts) for ordered open app IDs, the active tab, derived tabs and active pages, route synchronization, and catalog cleanup.
The shell composes `features/apps`, `features/compositions`, `features/widget-lifecycle` and `features/workbench` as peer features, so the Apps, Compositions and Lifecycle pages are not nested inside the workbench feature.
[workspace-page.ts](../src/app/features/workbench/workspace-page.ts) renders the active workspace tab inside the workbench feature, and shared remote metadata discovery lives in `core/federation/`.

## Tab bar behavior

`ShellNavigationStore` stores the ordered open app IDs and derives `openTabs` from `AppCatalogStore.cards()`, so catalog label, icon, badge, slug, and workspace changes apply without copying catalog records into tab state.
`APPS_TAB_ID`, `COMPOSITIONS_TAB_ID` and `WIDGET_LIFECYCLE_TAB_ID` in [shell-tabs.constants.ts](../src/app/shell/constants/shell-tabs.constants.ts) identify the fixed Apps, Compositions and Lifecycle tabs, and `isAdminOnlyTab()` marks the admin-only pair.
`SHELL_FIXED_TABS` in [shell-tabs.constants.ts](../src/app/shell/constants/shell-tabs.constants.ts) is the single descriptor source for the permanent Apps, Compositions and Lifecycle tabs, including their ids, page kinds, route segments, labels, and icons.
[ShellTabs](../src/app/shell/components/shell-tabs/shell-tabs.ts) renders the tab strip, assigns the fixed tab group, places the fixed descriptors first with no close button, hides the admin-only pair unless the session is a workspace admin, and maps open app tabs with `closable: true`.
Non-admin sessions receive only the Apps tab in `tabItems`; admin sessions receive Apps followed by Compositions and Lifecycle.
`ShellNavigationStore` rejects admin-only tab selection for non-admins, redirects direct `/compositions` and `/widget-lifecycle` visits to `/apps`, and reconciles the active tab when the admin state changes.
The default route `/` redirects to `/apps`, so Apps is the canonical starting page.
The tabs are visually segregated in the tab bar with `DsTabItem.group`: Apps, Compositions and Lifecycle use the shared `fixed` group, and workspace tabs use the `workspaces` group.
`ds-tabs` renders a divider between adjacent tabs whose group differs, so the fixed tabs stay distinct from workspace tabs.
Closing a workspace tab removes its app ID from the open list; when the closed tab was active, `onTabClose()` activates the next remaining tab, or the previous tab when closing the last one, and falls back to the Apps tab when no workspace tabs remain.
Open workspace tabs stay mounted and hidden rather than being destroyed when another tab is active, so their widgets keep their state and app channel subscriptions; closing a tab destroys its workspace page.
The Apps page and its Directory and My apps views render without the workspace sidebar and their main region scrolls independently of the grid views.
The route and catalog synchronization effects in [shell-navigation.store.ts](../src/app/shell/state/shell-navigation.store.ts) wait for `AppCatalogStore.loaded()` before applying the initial route and cleaning up removed catalog state, so catalog-backed slugs and tabs resolve after the shared catalog loads.

## Search and discovery

The directory toolbar provides full-text search, category chips, and a multi-select tag filter.
Search matches app name, description, footer label, category, and tags case-insensitively.
Category chips filter by app `category`, and every selected tag must match one of the app's tags.
The summary updates with the filtered count, and Clear filters resets the search, category, and tag selections when filters are active.
The page shows empty app and empty filter-result states.

## Admin app management

The Apps directory offers app creation, editing, and deletion only when `AccessService.canManageApps()` is true, which the backend grants to the `workspace-admin` role through the `manageApps` capability.
The `New app` button opens [app-editor-dialog.ts](../src/app/features/apps/components/app-editor-dialog/app-editor-dialog.ts) in create mode, and the edit action on a card opens the same dialog in edit mode.
The dialog collects a required name of up to 40 characters plus a description of up to 80 characters, category, tags, icon, and icon tone, and the Apps directory calls `AppCatalogStore.createApp()` or `updateApp()` from the `saved` output.
The editor prevents creating or saving apps whose name or description exceeds those limits.
The category field is a `ds-select` backed by the canonical registry loaded from `GET /api/app-categories`, defaults to `General`, and prevents arbitrary category values; see [app-categories.md](../../../configuration/docs/app-categories.md).
Catalog mutations are queued and applied from validated server responses, and the page shows `apps-load-error` and `apps-save-error` banners when catalog loading or saving fails.
Creating an app lets the backend assign a unique stable slug from the name and automatically creates a default `workspace` workspace copied from the app details; editing an app updates its metadata without changing its slug or workspaces.
The delete action on a card opens a confirmation dialog, and confirming calls `UserAppsStore.removeFavourite()` and `AppCatalogStore.deleteApp()`.
Deleting an app removes its workspaces and prunes every user's favourite ID, channel selection, workspace widget layout, and widget state for that app through backend cascade cleanup; derived shell tabs drop the deleted app automatically and shell catalog cleanup removes app-level state for the deleted app.
The catalog store exposes `loading`, `loadError`, `saveError`, and `saving` signals plus `createApp`, `updateApp`, `deleteApp`, `createWorkspace`, `updateWorkspace`, `deleteWorkspace`, and `reload` intent methods.

## Card layout

Each app renders through the shared [app-card.ts](../src/app/features/apps/components/app-card/app-card.ts) component inside an interactive `ds-card` with the app icon and icon tone, the app name as heading, and the app description as subheading.
The card click emits `open` and its accessible label is `Open <app name>`, or `<app name> is locked` when the card is locked.
The category appears in the card header action next to a favourite star toggle, tags appear in a single-line horizontally scrollable row of outline badges in the card body, and the footer label and icon describe the app origin.
Each app card renders a decorative top accent line through `ds-card` `accentTone`, resolved from the app category through the route-scoped `AppCategoriesStore`; missing or unknown categories fall back to the neutral accent, while the category badge continues to expose the category text.
The footer shows `Built-in app` with a layers icon for seeded apps and `Managed app` with a sparkles icon for admin-created apps.
Locked cards disable the card and show the lock reason, suggested cards show a reason line, and admin users see edit and delete actions in the footer when the card is editable or removable.
The favourite, edit, and delete controls sit inside the card chrome and remain independently clickable without opening the app.
Cards use `ds-card` fill sizing to stretch to equal-height grid rows in a responsive auto-fill grid, so a large app list stays scannable in dense and large density modes and in every token library and color scheme.
On mobile, cards fill the available width, the toolbar stacks below `md`, and card actions such as favourite, edit, delete, and open use touch-sized hit areas from the design system.
The search and tag filters stack below `md` so the toolbar does not scroll horizontally.

## Opening apps and routes

[app-card.model.ts](../src/app/features/apps/models/app-card.model.ts) converts each `CatalogApp` from [catalog-app.model.ts](../src/app/features/apps/models/catalog-app.model.ts) into an `AppCardItem` carrying the server-assigned `slug`, origin, and workspace definitions.
The backend generates unique kebab-case slugs with `uniqueSlug()`, so `Interopability Test` has slug `interopability-test`, and slugs stay stable when an app is renamed.
[AppsDirectory](../src/app/features/apps/apps-directory.ts) and [MyApps](../src/app/features/apps/my-apps.ts) forward card `open` events through their `openApp` outputs to [AppsPage](../src/app/features/apps/apps-page.ts), which re-emits them to [shell.ts](../src/app/shell/shell.ts).
`AppShell.onOpenApp()` passes the card ID to `ShellNavigationStore.openApp()`, which resolves the catalog card, records the app ID, and derives a closable tab keyed with the `app:` prefix from [app-identity.ts](../src/app/core/state/app-identity.ts) and [shell-tab.model.ts](../src/app/shell/models/shell-tab.model.ts).
The tab contains one workspace per catalog workspace definition, with IDs of the form `app:<appId>:<workspaceKey>` and the workspace `key` preserved on `WorkspaceConfig`.
Every catalog app has at least one workspace because the backend creates a default workspace for new apps and rejects deletion of the last workspace.
The shell ensures each configured widget type per workspace through `WorkbenchStore.ensureWidgetFromDefinition()` after both widget catalog metadata and persisted workspace widgets are ready.
Open app tabs are derived from the catalog, so label, icon, badge, slug, and workspace changes including workspace layout mode apply automatically; the store removes missing open app IDs, closes tabs for apps removed from the catalog, and falls back to the next tab or Apps when the active tab was removed.
Catalog cleanup removes workspace widget layouts, persisted widget state, and workspace selections for removed workspaces, and removes app channel selections for deleted apps.
The shell app route lookup does not consult `AccessService`, so a direct URL can still open a locked app tab, while card clicks are blocked for locked apps and hidden apps are omitted from the catalog response and lists.
When a tab for that app already exists, the shell activates it instead of adding a duplicate tab.

[shell-route.service.ts](../src/app/shell/services/shell-route.service.ts) parses the browser URL and maps tabs back to canonical paths.
`/<kebab-app-name>` opens or activates the matching app by stable catalog `slug`; for example `/interopability-test` lands in the Interopability Test app.
`/apps` opens the Apps Directory view, `/apps/my-apps` opens the My apps view, and `/my-apps` is a compatibility alias that canonicalizes to `/apps/my-apps`; `/compositions` opens the composition authoring page, `/widget-lifecycle` opens the Lifecycle page, `/` redirects to `/apps`, and unknown paths redirect to `/apps`.
The shell listens to `NavigationEnd`, keeps the URL in sync when tabs change, open, or close, and uses one wildcard route in [app.routes.ts](../src/app/app.routes.ts) so the shell and its open tabs survive navigation.
Unknown app slugs redirect to `/apps`.

## My apps view

[apps-page.ts](../src/app/features/apps/apps-page.ts) renders the secondary `ds-tabs` for Directory and My apps inside the permanent Apps tab and keeps both child views mounted with `hidden` and `inert`, so Directory filters and My apps state survive switching views.
The view selection is route-backed in `ShellNavigationStore`, follows `/apps` and `/apps/my-apps`, and the My apps view is deep-linkable and preserved when returning to the Apps tab.
[my-apps.ts](../src/app/features/apps/my-apps.ts) renders the user-specific view with Favourites and Suggested for you sections, and the header summary counts favourites and available apps.
The page reads visible apps from `AppCatalogStore` and per-user favourites from [user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts), both route-scoped stores provided in [app.routes.ts](../src/app/app.routes.ts).
`UserAppsStore` owns only favourite app IDs, loads them through `resource()`, mutates them through `toggleFavourite()` and `removeFavourite()`, and persists them through [user-apps.persistence.ts](../src/app/features/apps/state/user-apps.persistence.ts).
The persistence service validates backend responses and saves `{ favouriteAppIds }` snapshots to `/api/me/apps`, scoped to the authenticated user by the backend session cookie.

Favourites store catalog app IDs such as `builtin:orders` and `managed:<uuid>`.
The star toggle is available on every app card in both the Directory and My apps views, and toggling it updates the store immediately.
The Favourites section lists matching visible catalog apps sorted by name, and deleting an app removes its ID from every user's favourites.

Suggested apps are computed in [suggested-apps.ts](../src/app/features/apps/state/suggested-apps.ts) from visible catalog apps that are not already favourites.
Each candidate scores three points for sharing a category with a favourite app and one point for each shared tag, then sorts by score and name and keeps up to four apps.
Cards show the strongest match as a reason such as `More in Messaging`, `Matches messaging`, or the fallback `You might also like`.
With no favourites, visible catalog apps show as `Good starting point`; the empty state explains whether no apps are available or every available app is already favourited.
The Favourites empty state links back to the Directory view through the `openDirectory` output, which AppsPage turns into a Directory view selection inside the Apps tab.

## Related code

- [apps-page.ts](../src/app/features/apps/apps-page.ts) - combined Apps tab host, Directory/My apps secondary tabs, keep-alive view panels, and open-app forwarding.
- [apps-page.html](../src/app/features/apps/apps-page.html) - secondary tabs and hidden/inert directory and My apps panels.
- [apps-page.scss](../src/app/features/apps/apps-page.scss) - token-driven page and view panel styles.
- [apps-directory.ts](../src/app/features/apps/apps-directory.ts) - app directory component, filters, derived counts, admin dialogs, and app open events.
- [apps-directory.html](../src/app/features/apps/apps-directory.html) - toolbar, banners, empty states, card grid, app editor host, and delete confirmation dialog.
- [apps-directory.scss](../src/app/features/apps/apps-directory.scss) - token-driven page, toolbar, state, and card grid styles.
- [my-apps.ts](../src/app/features/apps/my-apps.ts) - personal app view, favourites, and suggestions.
- [my-apps.html](../src/app/features/apps/my-apps.html) - personal app sections and empty states.
- [my-apps.scss](../src/app/features/apps/my-apps.scss) - token-driven section, empty state, and card grid styles.
- [apps-view.model.ts](../src/app/features/apps/models/apps-view.model.ts) - `AppsView` type and guard for route-backed Directory and My apps view state.
- [app-card.ts](../src/app/features/apps/components/app-card/app-card.ts) - shared app card with open overlay action, category badge, favourite toggle, tags, footer, and optional edit and delete actions.
- [app-card.html](../src/app/features/apps/components/app-card/app-card.html) - card layout and dynamic `app-card-*` test IDs.
- [app-editor-dialog.ts](../src/app/features/apps/components/app-editor-dialog/app-editor-dialog.ts) - create and edit app form dialog with `appedit-*` test IDs.
- [catalog-app.model.ts](../src/app/features/apps/models/catalog-app.model.ts) - `CatalogApp`, `CatalogWorkspace`, and editor value models.
- [app-card.model.ts](../src/app/features/apps/models/app-card.model.ts) - app card model and catalog-to-card conversion.
- [app-catalog.store.ts](../src/app/features/apps/state/app-catalog/app-catalog.store.ts) - route-scoped shared catalog state and admin intent methods.
- [app-catalog.persistence.ts](../src/app/features/apps/state/app-catalog/app-catalog.persistence.ts) - validated `/api/apps` reads and mutation HTTP calls.
- [app-categories.store.ts](../src/app/features/apps/state/app-categories/app-categories.store.ts) - route-scoped canonical category registry state and category-to-accent resolution.
- [app-categories.persistence.ts](../src/app/features/apps/state/app-categories/app-categories.persistence.ts) - validated `/api/app-categories` reads.
- [app-category.model.ts](../src/app/features/apps/models/app-category.model.ts) - category registry interfaces, fallback registry, and category resolution helpers.
- [user-apps.store.ts](../src/app/features/apps/state/user-apps.store.ts) - route-scoped favourites state.
- [user-apps.persistence.ts](../src/app/features/apps/state/user-apps.persistence.ts) - validated `/api/me/apps` reads and writes.
- [suggested-apps.ts](../src/app/features/apps/state/suggested-apps.ts) - scoring and reason strings for suggested apps.
- [app-access.ts](../src/app/features/apps/state/app-access.ts) - locked card decoration from effective access decisions.
- [shell.ts](../src/app/shell/shell.ts) - shell composition, top bar bindings, page switching, and help snackbar feedback.
- [shell-tabs.ts](../src/app/shell/components/shell-tabs/shell-tabs.ts) - tab strip component and fixed and app tab item builder.
- [shell-user-menu.ts](../src/app/shell/components/shell-user-menu/shell-user-menu.ts) - user menu component, menu items, preference actions, logout, and snackbar feedback.
- [shell-app-tab.ts](../src/app/shell/components/shell-app-tab/shell-app-tab.ts) - keep-alive workspace tab panel component.
- [shell-navigation.store.ts](../src/app/shell/state/shell-navigation.store.ts) - open app IDs, active tab, derived tabs and active fixed page, route synchronization, app opening, catalog cleanup, app widget ensuring, and navigation lock checks.
- [shell-catalog-snapshot.ts](../src/app/shell/state/shell-catalog-snapshot.ts) - catalog ID snapshots and removed app and workspace ID diffs.
- [shell-route.service.ts](../src/app/shell/services/shell-route.service.ts) - descriptor-driven URL parsing, active-route matching, and canonical tab route paths.
- [shell-tabs.constants.ts](../src/app/shell/constants/shell-tabs.constants.ts) - fixed tab descriptors, permanent tab IDs, and tab group values.
- [app-identity.ts](../src/app/core/state/app-identity.ts) - stable app tab, app, and workspace ID helpers.
- [shell-tab.model.ts](../src/app/shell/models/shell-tab.model.ts) - fixed tab descriptor, app tab types, and catalog card to app tab conversion.
- [shell.html](../src/app/shell/shell.html) - shell layout, tab bar bindings, and peer page switching.
- [workspace-page.ts](../src/app/features/workbench/workspace-page.ts) - active workspace tab page, workspace selection, and workspace catalog actions.
- [tabs.ts](../../../libs/design-system/navigation/src/lib/tabs/tabs.ts) - `closable`, `group` divider, and `tabClose` support.
- [local-backend.md](../../../tools/local-backend/docs/local-backend.md) - catalog endpoints, seeding, capabilities, and cleanup rules.
- [app-categories.md](../../../configuration/docs/app-categories.md) - canonical app category registry and accent mapping.
- [ADR 0007](../../../docs/adr/0007-state-persistence-auth-and-app-catalog.md) - shared catalog, capability, and cleanup decision.
- [auth-and-access.md](./auth-and-access.md) - app access filtering, locked cards, and session capabilities.
- [workspace-widgets.md](./workspace-widgets.md) - catalog workspace add, edit, and delete actions.
- [state-management.md](./state-management.md) - state ownership and local filter state.
- [app-catalog.spec.ts](../../../tests/catalog/app-catalog.spec.ts) - admin app and workspace CRUD and non-admin enforcement coverage.
