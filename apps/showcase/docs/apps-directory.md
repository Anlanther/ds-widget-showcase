# App Directory and Tabs

This document covers the shell tabs, the Apps Directory view, app cards, and app opening and routing.
Admin app creation, editing, and deletion live in [app-management.md](./app-management.md), and favourites and suggested apps live in [my-apps.md](./my-apps.md).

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

## Card layout

Each app renders through the shared [app-card.ts](../src/app/features/apps/components/app-card/app-card.ts) component inside an interactive `ds-card` with the app icon and icon tone on the trailing side of the header, the app name as heading, and the app description as subheading.
The card click emits `open` and its accessible label is `Open <app name>`, or `<app name> is locked` when the card is locked.
The category appears in the card header action next to a favourite star toggle, tags appear in a single-line truncated row of outline badges in the card body with a right-edge fade, and hovering the tag row shows the full tag list in a tooltip.
The footer label and icon describe the app origin.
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

## Related code

- [apps-page.ts](../src/app/features/apps/apps-page.ts) - combined Apps tab host, Directory and My apps secondary tabs, keep-alive view panels, and open-app forwarding.
- [apps-page.html](../src/app/features/apps/apps-page.html) and [apps-page.scss](../src/app/features/apps/apps-page.scss) - secondary tabs, hidden and inert view panels, and token-driven page styles.
- [apps-directory.ts](../src/app/features/apps/apps-directory.ts), [apps-directory.html](../src/app/features/apps/apps-directory.html), and [apps-directory.scss](../src/app/features/apps/apps-directory.scss) - app directory component, filters, derived counts, admin dialogs, app open events, and page styles.
- [app-card.ts](../src/app/features/apps/components/app-card/app-card.ts) and [app-card.html](../src/app/features/apps/components/app-card/app-card.html) - shared app card with open overlay action, category badge, favourite toggle, tags, footer, optional edit and delete actions, and dynamic `app-card-*` test IDs.
- [catalog-app.model.ts](../src/app/features/apps/models/catalog-app.model.ts), [app-card.model.ts](../src/app/features/apps/models/app-card.model.ts), and [apps-view.model.ts](../src/app/features/apps/models/apps-view.model.ts) - catalog app, workspace, card conversion, editor value, and view-state models.
- [shell.ts](../src/app/shell/shell.ts), [shell.html](../src/app/shell/shell.html), [shell-tabs.ts](../src/app/shell/components/shell-tabs/shell-tabs.ts), [shell-user-menu.ts](../src/app/shell/components/shell-user-menu/shell-user-menu.ts), and [shell-app-tab.ts](../src/app/shell/components/shell-app-tab/shell-app-tab.ts) - shell composition, layout, tab strip, user menu, and keep-alive workspace tab panel.
- [shell-navigation.store.ts](../src/app/shell/state/shell-navigation.store.ts), [shell-catalog-snapshot.ts](../src/app/shell/state/shell-catalog-snapshot.ts), and [shell-route.service.ts](../src/app/shell/services/shell-route.service.ts) - open app IDs, active tab, derived tabs and fixed pages, catalog ID diffs, app opening, store cleanup, and URL parsing and reconciliation.
- [shell-tabs.constants.ts](../src/app/shell/constants/shell-tabs.constants.ts), [shell-tab.model.ts](../src/app/shell/models/shell-tab.model.ts), [app-identity.ts](../src/app/core/state/app-identity.ts), and [app.routes.ts](../src/app/app.routes.ts) - fixed tab descriptors and IDs, app tab types and conversion, stable IDs, and shell routes.
- [tabs.ts](../../../libs/design-system/navigation/src/lib/tabs/tabs.ts) - `closable`, `group` divider, and `tabClose` support.
- [local-backend.md](../../../tools/local-backend/docs/local-backend.md), [ADR 0007](../../../docs/adr/0007-state-persistence-auth-and-app-catalog.md), [auth-and-access.md](./auth-and-access.md), [workspace-widgets.md](./workspace-widgets.md), and [state-management.md](./state-management.md) - catalog endpoints and seeding, shared catalog decisions, access filtering, workspace actions, and state ownership.
