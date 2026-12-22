# ADR 0009: Showcase Shell and Workbench

## Status

Accepted

Gridster row sizing and scrolling are superseded by [ADR 0013: Viewport-Fit Workbench Grid Layout](./0013-viewport-fit-workbench-grid-layout.md).

The per-user workspace metadata override decision is superseded by [ADR 0019: Admin-Managed App and Workspace Catalog](./0019-admin-managed-app-and-workspace-catalog.md); workspace metadata and workspace add, edit, and delete actions now live in the shared backend app catalog.

## Date

2026-12-20

## Scope

- `showcase`
- `widget`
- `design-system`
- `shell`
- `workbench`

## Context

Showcase workspaces display widgets and need users to add, remove, move, and resize them.
A grid layout with drag, resize, collision handling, and persisted positions required either a dedicated grid library or custom layout code, and state needed an owner that survives tab and workspace switches without becoming a global store.
Showcase also hosted three visually indistinguishable page types in one flat `ds-tabs` list: the permanent Apps directory, the permanent My Apps page, and closable workspace tabs such as Overview, Projects, and Team.
Users could not scan where directory pages ended and workspaces began, and `ds-tabs` had no way to express visual separation between tab types.
The showcase component tree made the structure misleading: `features/workbench/workbench.ts` acted as both the application shell and the workspace page, imported the Apps and My Apps pages from `features/apps`, and owned code such as `WidgetCatalog` that the apps directory also consumed, while apps and workspaces are peer page types.
App cards in the Apps directory and My Apps pages were not actionable, users could not open an app from the directory or link directly to an app, and the shell kept open workspace tabs in local signals and used signal-based page switching so the browser URL did not identify the active app.
The app name is the user-facing identity shown on cards, while the widget `type` is an internal catalog key that sometimes differs from the name, such as `Form controls` with type `controls`.
The shell rendered only the active workspace tab with `@if` and `WorkspacePage` rendered only the active workspace grid, so switching tabs or workspaces destroyed the previous widget components, removed their subscriptions, and reset their local state, while cross-app and cross-workspace channel communication needs widgets in another open app or workspace to stay live.
The user chose to keep open tabs or workspaces mounted and hidden rather than using retained messages or live-only delivery.
Workspaces came from static seed constants so users could not update a workspace name, icon, description, or badge, the workspace sidebar had a fixed grid column width and no collapsed state, and the floating widget menu stayed visible over every workspace instead of being opened from the sidebar.
The user requested moving the widget menu button into its own workspace sidebar section together with an Edit workspace button, updating workspace name, icon, and other metadata, mapping adding widgets and editing workspace metadata to a specific role, and making the workspace sidebar adjustable and collapsible with the workspace icon shown when collapsed.

## Decision

### Gridster2 and workbench state

- Use `angular-gridster2` for workspace widget layout with a 12-column grid, fixed row height, vertical scrolling, and bounded sizes from `widget-grid.constants.ts`.
- Enable drag only from the `.widget-drag-handle` button through `draggable.ignoreContent`, and enable resize on the east, south, and southeast edges.
- Store widget instance metadata, placement, and size in a route-provided `WorkbenchStore` in `apps/showcase/src/app/features/workbench/state/workbench/workbench.store.ts`.
- Keep layout algorithms in pure helpers in `state/workbench/widget-layout.ts`, including clamping, initial packing, free-position search, and UUID generation.
- Seed workspace widgets from `WORKSPACE_TABS` combined with discovered `WidgetCatalog` metadata, persist edits through the local backend contract in [ADR 0010](./0010-state-management-persistence-and-debugging.md), and provide add, edit, and remove flows through the widget menu and editor dialog, updating `SharedStateService` when widgets are added or removed.

### Shell and grouped tabs

- Give `DsTabItem` an optional `group?: string` field and render a presentation-only divider inside `ds-tabs` between adjacent tabs whose group differs, using semantic design tokens that scale with density.
- Keep one `role="tablist"` so roving tabindex, keyboard navigation, close focus handling, and ARIA selection stay unchanged.
- Assign showcase tabs to three groups: `apps` for the Apps directory, `personal` for My Apps, and `workspaces` for closable workspace tabs.
- Extract the application shell into `apps/showcase/src/app/shell/` as `AppShell`, which owns the top `ds-tab-bar`, grouped tab items, tab open and close state, top-bar controls, the shared notice, and widget state seeding.
- Keep `features/apps` for the Apps directory and My Apps pages and `features/workbench` for the workspace page and widget grid as peer features under `src/app/features/`.
- Turn the old workbench body into `WorkspacePage` in `features/workbench/workspace-page.ts` and pass the active tab and notice between it and the shell.
- Move shared remote metadata discovery to `src/app/core/federation/` as `widget-catalog.ts`, its model, and the remote expose constants so both apps and workbench features consume it without cross-feature imports.
- Keep page switching signal-based inside `AppShell`, and keep the `workbench` feature name and `WorkbenchStore` stable to avoid changing widget contracts and existing decisions.

### App tabs and routes

- Make each app card open a closable shell tab keyed by the app ID, and derive a kebab-case route slug from the app name for URL addressing.
- `AppCardItem` carries the name-derived `slug` and, for catalog apps, the widget `type`.
- `AppCard` renders an overlay open button with an accessible name above the card while keeping favourite and delete controls above the overlay, so inner controls do not open the app.
- `AppsDirectory` and `MyApps` emit `openApp` events to `AppShell`, which creates one tab per app, activates the existing tab when that app is already open, and ensures catalog app tabs contain one instance of their widget through `WorkbenchStore.ensureWidgetFromDefinition()`.
- Created app tabs open with an empty workspace so widgets can be added to them later.
- Route `/kebab-app-name` opens or activates the matching app, checking catalog apps before created apps, while `/apps`, `/my-apps`, `/workspaces/<tab-id>`, and `/` map to the Apps directory, My Apps, non-default seeded workspace tabs, and the default Overview tab.
- The shell parses the URL with `parseShellRoute()`, maps tabs to canonical paths with `routePathForTab()`, listens to `NavigationEnd`, and keeps the URL in sync when tabs change, open, or close.
- `app.routes.ts` uses one wildcard route for the shell so Angular reuses the shell component and its open tab state across URL changes, and unknown app slugs wait for catalog metadata before redirecting to `/`.
- Extract shell tab and navigation state into the route-scoped `ShellNavigationStore`, which owns `openTabs`, `activeTabId`, app opening, tab switching and closing, route reconciliation, widget ensuring for every workspace in a tab, and navigation lock checks.
- Move workspace selection into the route-scoped `WorkspaceSelectionStore`, keyed by shell tab ID, so `WorkspacePage` reads the selected workspace from the store and the host bridge in [ADR 0005](./0005-widget-contract-messaging-and-host-commands.md) can target a workspace before or after activating a tab, and keep the sidebar selection controlled so a rejected navigation attempt does not visually change the active workspace.

### Keep open workbenches mounted

- Render every open workspace tab's `WorkspacePage` at once in `AppShell` and keep non-active tabs mounted but hidden.
- Hide inactive tab panels with the native `hidden` attribute and `inert`, and hide the whole workspace panel container while the Apps or My Apps page is active without destroying its child pages.
- Render every workspace grid of a workspace page at once and hide inactive grids with `hidden` and `inert`, so switching workspaces only toggles visibility.
- Add an `active` input to `WorkspaceGrid` and recalculate the Gridster layout when a hidden grid becomes visible, because Gridster initializes with zero dimensions while hidden.
- Keep the visible workbench notice isolated so hidden workbench pages cannot overwrite the active workbench notice.
- Keep closing an app tab as the lifecycle boundary that destroys its workspace page, unsubscribes its widgets, and resets their local state, so widget local state survives tab and workspace switches and resets on tab close or page reload.

### Workspace sidebar and metadata

- Make the workspace sidebar a feature component under `features/workbench/components/workspace-sidebar` built on design system primitives.
- Render the `Actions` section at the top only when the signed-in role has at least one workspace management capability per [ADR 0011](./0011-authentication-access-and-roles.md), containing the `Widgets` button that opens the floating widget menu and the `Edit workspace` button that opens `WorkspaceEditorDialog`, followed by the workspace list and the app channel selector from [ADR 0005](./0005-widget-contract-messaging-and-host-commands.md).
- Make the expanded sidebar resizable from `200` to `420` pixels with a default of `264` pixels through an accessible separator that supports pointer dragging and keyboard arrow, Home, and End keys.
- Make the collapsed sidebar an icon rail that shows the active workspace icon in the header and each workspace icon in the list, with icon-only action buttons and accessible labels.
- Keep collapsed and width state in the route-scoped `WorkspaceSidebarStore`, so they survive workspace tab switches while the shell is mounted and reset on page reload.
- Keep the floating widget menu component for searching and adding widgets, make its visibility controlled by the sidebar button, and allow it to close from its header close button, the sidebar button, or workspace selection.
- Add a `WorkspaceMetadata` model with `label`, `icon`, `description`, optional `badge`, and optional `badgeVariant`, and open `WorkspaceEditorDialog` for the active workspace from the sidebar action section.
- Keep `WorkspaceMetadataStore` route-scoped, load persisted overrides through `resource()`, merge them over seeded and app-tab workspaces in `WorkspacePage`, and save changes through `WorkspaceMetadataPersistence` following [ADR 0010](./0010-state-management-persistence-and-debugging.md).
- Clearing a badge in the editor removes both badge and badge variant instead of leaving the seeded badge behind, and metadata changes update the sidebar and workspace dialogs immediately through computed merged workspaces.

## Alternatives considered

- **Build a custom CSS grid and drag-resize implementation** - rejected because collision handling, resize handles, and drag constraints are substantial and error-prone.
- **Use static CSS grid layout without drag or resize** - rejected because workspace customization is a core requirement.
- **Use absolute freeform positioning** - rejected because widgets would overlap unpredictably and lose responsive packing.
- **Store layout in the global app store or `localStorage`** - rejected because session layout belongs to the route and persisted showcase state moved to the backend.
- **Put layout logic inside the grid component** - rejected because pure helpers keep clamping and packing testable and reusable by the dialog and store.
- **Keep apps rendered inside the workbench component and only restyle tabs** - rejected because apps and workspaces are peer pages, so the dependency direction and component ownership stayed misleading.
- **Add a tab `variant` or `kind` tied to showcase page names** - rejected because page-type names are app-specific and would leak business concepts into `@design-system/navigation`.
- **Render separate tablists or ARIA group wrappers per tab group** - rejected because it complicates roving tabindex and keyboard navigation across the single primary tab strip without a user-facing need.
- **Add a per-tab `dividerBefore` flag** - rejected because group identity is semantic and lets consumers add or reorder tabs without recalculating neighbour flags.
- **Rename `features/` to `pages/` or split the apps directory and My Apps into separate features** - rejected for now because both pages share app cards and user app state, and the existing feature state convention expects `features/<feature>/state/`.
- **Open an app tab with an imperative signal only and leave the browser URL unchanged** - rejected because app tabs would not be shareable or survive reload, and navigation state would remain duplicated in shell signals rather than owned by the router URL.
- **Add separate Angular route components for each app page** - rejected because the shell would be destroyed and recreated between routes, losing open tabs, and app definitions are discovered at runtime rather than statically.
- **Use the widget `type` as the route slug** - rejected because the requirement ties endpoints to the app name, and names such as `Form controls` or `Component showcase` should address as `form-controls` and `component-showcase`.
- **Make the whole interactive card a single button role** - rejected because favourite and delete buttons inside an interactive card create nested interactive controls, harming accessibility; the overlay open button keeps controls as siblings.
- **Scope opening to catalog apps only and leave created app cards inert** - rejected because created apps are app cards users expect to open into their own workspace.
- **Reuse seeded workspace tabs by app name, such as mapping `Team` to the seeded Team tab** - rejected because catalog app names are the source of app endpoints and can overlap seeded tab ids.
- **Render only the active tab and workspace and rely on retained messages** - considered earlier, but rejected by the user decision to keep open tabs and workspaces mounted and hidden.
- **Use route reuse or keep-alive routing with separate route components** - rejected because the shell already stays mounted under one wildcard route, and app tabs are dynamic runtime state rather than static routes.
- **Keep only the active app mounted and use `BroadcastChannel` across browser windows** - rejected because the requirement targets apps open in the same showcase session and would add cross-window transport without solving hidden workspace widgets.
- **Keep only the active workspace mounted within a tab** - rejected because widgets placed in different workspaces of the same app also need to stay subscribed.
- **Keep all widgets mounted and visible but offscreen with layout dimensions** - rejected because native `hidden` and `inert` keep hidden UI out of focus order and the accessibility tree; explicit Gridster resize on activation handles the layout.
- **Extend `DsSidenavContainer` for the workspace sidebar** - rejected because the workspace sidebar needs a persistent resizable icon rail rather than an open and close drawer, while the feature still composes design system primitives and tokens.
- **Persist sidebar width and collapse state in backend preferences** - deferred because the user asked for adjustable and collapsible behaviour rather than cross-reload persistence; route-scoped state keeps the change focused and can move to backend preferences later if needed.
- **Store the selected workspace locally in `WorkspacePage`** - rejected because the host bridge cannot target a workspace in an already open app.
- **Store workspace metadata or sidebar layout in `localStorage`** - rejected because [ADR 0010](./0010-state-management-persistence-and-debugging.md) moved persisted showcase state to the local backend.

## Consequences

### Positive

- Users can drag, resize, add, edit, and remove widgets with Gridster collision handling, and layout edits survive tab and workspace switches while persisting per user through the backend.
- `ds-tabs` consumers can visually segregate arbitrary tab groups by setting `group`, while ungrouped tabs keep their previous appearance, and showcase visibly separates Apps, My Apps, and workspace tabs with dividers while keeping apps and workbench as peer features under the shell.
- App cards in Apps and My Apps open tabs, reopening an already open app activates its existing tab without duplicating it, app names are addressable as kebab-case endpoints under `/`, and open tabs and the active page survive URL navigation because the shell stays mounted under the wildcard route.
- Widgets in open apps and all workspaces of an app stay subscribed and receive live channel messages while hidden, messages sent to an open but inactive app are visible when switching to it, and widget local state survives tab and workspace switches and resets only when the tab closes or the page reloads.
- Workspace targeting is reactive and survives keep-alive tab switching because selection is keyed by tab ID in a route-scoped store.
- Workspace names, icons, descriptions, and badges are customizable per user and survive reloads without editing seed constants, and sidebar collapse and width state survive tab switches but reset on page reload.

### Negative

- The workspace depends on `angular-gridster2`.
- Widget drag starts only from the handle so embedded controls remain interactive, and removing a widget clears its shared state entry.
- More widget remotes stay loaded at once, and hidden Gridster grids rely on resize recalculation when shown; only the active tab and workspace are interactive or exposed to assistive technology.
- Reserved route segments `apps`, `my-apps`, and `workspaces` take precedence over app slugs with the same name, and unknown paths redirect to the default Overview tab at `/`.
- Workspace metadata changes update the sidebar and workspace dialogs immediately through computed merged workspaces, while workspace metadata, widget layout, and widget metadata load asynchronously and stores expose loading, load error, and save error signals.

### Neutral

- `WorkspacePage` owns workspace selection, editor state, and widget actions while `AppShell` owns shell-level navigation and notices, and shared federation metadata discovery lives in `core/federation/` and no longer depends on the workbench feature.
- The workspace widget menu no longer renders by default; it opens from the sidebar action section and closes from its header, the sidebar button, or workspace selection.
- The sidebar and widget menu are documented in [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md), [state-management.md](../../apps/showcase/docs/state-management.md), and [local-backend.md](../../tools/local-backend/docs/local-backend.md).

## References

- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [app-channels.md](../../apps/showcase/docs/app-channels.md)
- [design-system-components-navigation.md](../../libs/design-system/navigation/docs/design-system-components-navigation.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- `libs/design-system/navigation/src/lib/tabs/tabs.ts`
- `apps/showcase/src/app/shell/shell.ts`
- `apps/showcase/src/app/shell/shell.html`
- `apps/showcase/src/app/shell/utils/shell-routes.ts`
- `apps/showcase/src/app/shell/utils/app-tab.ts`
- `apps/showcase/src/app/shell/state/shell-navigation.store.ts`
- `apps/showcase/src/app/features/apps/components/app-card/app-card.ts`
- `apps/showcase/src/app/features/workbench/workspace-page.ts`
- `apps/showcase/src/app/features/workbench/workspace-page.html`
- `apps/showcase/src/app/features/workbench/state/workbench/workbench.store.ts`
- `apps/showcase/src/app/features/workbench/state/workbench/widget-layout.ts`
- `apps/showcase/src/app/features/workbench/state/workspace-selection/workspace-selection.store.ts`
- `apps/showcase/src/app/features/workbench/components/workspace-grid/workspace-grid.ts`
- `apps/showcase/src/app/features/workbench/components/workspace-sidebar/workspace-sidebar.ts`
- `apps/showcase/src/app/features/workbench/components/workspace-editor-dialog/workspace-editor-dialog.ts`
- `apps/showcase/src/app/features/workbench/state/workspace-metadata/workspace-metadata.store.ts`
- `apps/showcase/src/app/features/workbench/state/workspace-sidebar/workspace-sidebar.store.ts`
- [ADR 0005: Widget Contract, Messaging, and Host Commands](./0005-widget-contract-messaging-and-host-commands.md)
- [ADR 0013: Viewport-Fit Workbench Grid Layout](./0013-viewport-fit-workbench-grid-layout.md)
- [ADR 0010: State Management, Persistence, and Debugging](./0010-state-management-persistence-and-debugging.md)
- [ADR 0011: Authentication, Access, and Roles](./0011-authentication-access-and-roles.md)
