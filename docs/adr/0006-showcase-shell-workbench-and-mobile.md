# ADR 0006: Showcase Shell, Workbench, and Mobile

## Status

Accepted

## Scope

- `showcase`
- `workbench`
- `shell`
- `grid`
- `design-system`
- `widget`
- `widget-frame`
- `local-backend`

## Context

Showcase hosts a permanent Apps tab with Directory and My apps views, admin-only Compositions and Lifecycle tabs, and closable workspace tabs; users add, move, resize, collapse, and configure widgets per workspace.
Open apps and workspaces must stay mounted so widgets in hidden tabs keep receiving messages and preserving local state.
Workspaces need viewport-fit and optional scrolling layouts, free placement, responsive compact behavior on phones, and type-scoped widget collapse.
Workspace layout mode and metadata belong to shared workspace catalog configuration rather than per-user preference state.

## Decision

### Shell, grouped tabs, and app routes

- Use `angular-gridster2` for workspace layout with a 12-column grid, drag only from `.widget-drag-handle`, resize on east, south, and southeast edges, and `pushItems` enabled so widgets cannot overlap.
- Keep layout algorithms in pure helpers (`widget-layout.ts`) and place states in route-scoped stores, ensuring widgets from catalog workspace widget types and discovered catalog metadata after persisted workspace widgets are hydrated.
- Give `DsTabItem` an optional `group` field rendering a presentation-only divider between adjacent groups while keeping one `role="tablist"` and existing keyboard and ARIA behavior.
- Group showcase tabs into `fixed` and `workspaces`, and extract `AppShell` under `apps/showcase/src/app/shell/` composing the tab strip, user menu, and keep-alive workspace tab panels while owning top-bar controls, page switching, and snackbar feedback.
- Keep `features/apps` and `features/workbench` as peer features, with `WorkspacePage` owning workspace content and shared federation metadata discovery in `core/federation/`.
- Make app cards open closable shell tabs keyed by app ID with kebab-case routes derived from the app name, reusing the existing tab when open, and ensure catalog app tabs contain one instance of their widget.
- Use one wildcard shell route so the shell stays mounted across URL changes, parse and sync routes with shell utilities, keep ordered open app IDs and the active tab in a route-scoped `ShellNavigationStore`, derive open tabs from `AppCatalogStore.cards()` and fixed tab descriptors, and keep workspace selection in a route-scoped `WorkspaceSelectionStore` keyed by tab ID.
- Keep reserved route segments `apps`, `my-apps`, `compositions`, `widget-lifecycle`, and `workspaces` ahead of app slugs, use `/apps/my-apps` as the My apps deep link with `/my-apps` retained as a compatibility alias, redirect `/` to `/apps`, and redirect unknown paths to `/apps`.
- Show the Compositions and Lifecycle tabs only to workspace admins, redirect non-admin admin-tab routes to Apps, and show the session role and groups in the user menu; see [ADR 0011](./0011-admin-only-shell-tabs-and-role-group-display.md).

### Keep open workbenches mounted

- Render every open tab's `WorkspacePage` and every workspace grid at once, hiding inactive panels with `hidden` and `inert` and recalculating Gridster layout when a hidden grid becomes visible.
- Keep widget local state alive across tab and workspace switches and reset it only on tab close or page reload, and show transient snackbar feedback only for the active workspace while hidden pages stay silent.
- Keep the state debugging aid additive and dev-only: use Angular DevTools as the primary tool, keep `debugName` on signals, computeds, linked signals, effects, and resources, and expose a dev-only `__showcase` bridge behind `isDevMode()`.

### Workspace sidebar and metadata

- Build the workspace sidebar from design system primitives, showing the `Actions` section only for roles with management capabilities (widget menu and edit workspace buttons), followed by the workspace list and app channel selector.
- Make the expanded sidebar resizable from `200` to `420` pixels with a default of `264` pixels through an accessible separator supporting pointer and keyboard input, and make the collapsed sidebar an icon rail.
- Keep collapsed and width state in a route-scoped `WorkspaceSidebarStore` so it survives tab switches and resets on reload.
- Keep the floating widget menu for searching and adding widgets, controlled by the sidebar button and closable from its header, the sidebar button, or workspace selection.
- Let visible widget menu items be dragged onto the active workspace in addition to click-to-add, using the docked menu behavior and compact stack drop handling recorded below.
- Keep workspace metadata (label, icon, description, optional badge and variant) in the shared catalog in [ADR 0007](./0007-state-persistence-auth-and-app-catalog.md), edited through the workspace editor and delete confirmation dialog; clearing a badge clears its variant too.

### Grid sizing, layout modes, and free placement

- Observe the grid host with `ResizeObserver`, coalesce callbacks with `requestAnimationFrame`, call `gridster.api.resize()` when size changes, and recompute on hidden-to-visible activation.
- Keep `CompactType.None` so drag and drop honors intentional vertical gaps and lower rows, while `pushItems` prevents overlap; keep saved layouts in row and column units with no migration or upward compaction.
- Add `layoutMode: "fit" | "scroll"` to the shared workspace catalog record, defaulting to `"fit"` for new, existing, and seeded workspaces, persisted through workspace catalog endpoints, and only changeable by users with `manageWorkspaces`.
- Fit mode (`GridType.Fit`) derives `minRows` from the measured height and target 72 pixel row height so workspaces fit the viewport without internal scrolling; scroll mode (`GridType.VerticalFixed` at the same row height) scrolls inside the workspace grid while the shell, page, sidebar, and frames stay viewport-fixed.
- Keep the shell host at `100dvh` with `overflow: hidden`, keep workspace and grid wrappers constrained with `min-height: 0`, remove the grid's `480px` minimum height, keep the sidebar internally scrollable, and hide the layout-mode toggle in compact mode.
- Use a WorkspacePage-scoped transient drag coordinator for widget menu placement instead of native HTML5 drag and drop or a new drag dependency; mouse, touch, and pen drags start directly from the menu item after a movement threshold.
- Resolve desktop drop previews from Gridster's measured column and row geometry, include the scroller offset in scroll mode, clamp edge drops, and use `findNearestAvailableLayout()` for occupied cells so preview and commit share the same legal result. Compact drops target the whole stack and use normal available-layout placement.
- Temporarily hide the docked compact menu during a widget drag so the stack drop overlay is visible, and restore it on drop or cancellation; click-to-add, Escape cancellation, outside drops, and pointer cancellation remain supported.

### Type-scoped widget collapse

- Store collapsed state per user keyed by stable widget type ID in a root `WidgetCollapseStore`, persisted through an ungated per-user `/api/me/widget-collapse` resource, hydrated during session initialization, and reset on logout.
- Expose `collapsible` and `collapsed` as host-owned workspace frame state handled directly in `WorkspaceGrid`; allow collapse for every role and for locked widgets.
- Render collapsed Gridster items at one row with per-item bounds, disable drag and resize for them, ignore layout events for collapsed items, and leave the saved `WidgetLayout` untouched so expanding restores geometry.
- Render collapsed compact stack cards at `WIDGET_STACK_COLLAPSED_HEIGHT` with full width and reorder controls, and do not reflow other widgets on collapse.
- Keep type-level collapse preferences independent of catalog deletion cascade cleanup and treat entries for retired types as harmless.

### Workspace widget maximize

- Give expanded Gridster workspace frames a host-owned maximize/restore control beside the collapse toggle when maximized is enabled, available to every role and locked widgets because it is a personal view action like collapse.
- Own maximize state as transient component-local state in `WorkspaceGridCanvas`, keep the same mounted widget instance, and fill the visible canvas with a fixed-position widget slot inside its Gridster item without changing the saved `WidgetLayout` or emitting layout saves.
- Use top/left Gridster item positioning so the fixed-position slot resolves against the viewport without overriding Gridster's inline styles or using `!important`.
- Hide other Gridster items with `visibility: hidden`, `inert`, and `aria-hidden`, disable Gridster drag, resize, and layout events while maximized, and restore the saved geometry on exit.
- Do not show maximize while a widget is collapsed, in the compact stack, or on headerless placements; keep edit and remove visible while maximized, hide the size readout, collapse toggle, and drag handle, and render a floating restore action if a maximized widget's header is hidden.
- Keep scroll-mode maximize bounded to the visible canvas and recalculate Gridster layout after restore.

### Mobile and touch support

- Add `DsMediaQueryService` in `@design-system/ui` as a cached signal-based `matchMedia` wrapper and use it to switch the workbench into compact mode at up to `lg` (900px).
- Apply shared touch sizing under `pointer: coarse` to buttons, icon buttons, drag handles, tabs, menus, form controls, pickers, paginator, list and nav items, chips, tree rows, stepper headers, and switch hit areas, and keep hover styling behind `hover-capable`.
- Make `ds-dialog` a full-width bottom sheet below `sm` with `dvh` height, internal scrolling, safe-area padding, and reduced motion; make `ds-bottom-sheet` `dvh` and safe-area aware; cap menu, select, autocomplete, and picker panels to the viewport; make snackbars safe-area aware; skip hover tooltips on touch; and listen to `visualViewport` for anchored overlays.
- Above `sm`, `ds-dialog` supports pointer and keyboard resizing from edge and corner separators and maximize and restore to the safe viewport area; below `sm`, resize and maximize controls stay hidden and explicit dialog dimensions are ignored; see [ADR 0012](./0012-widget-dialogs.md).
- Scroll the active tab into view, compact tab-bar padding below `sm`, wrap toolbars below `md`, allow horizontal stepper scrolling below `md`, reflow paginator controls below `sm`, and add pointer-based tree drag handling for touch and pen.
- Replace the stacked sidebar in compact mode with a compact workspace bar and overlay drawer built from `ds-sidenav-container`, render widgets as a vertically scrolling full-width stack ordered by layout `y` then `x`, and derive card heights from saved row counts; keep the 12-column persisted layout unchanged.
- Let workspace admins reorder stacked widgets with move up and down buttons that swap layouts through `findAvailableLayout`, present the widget menu as a docked panel in compact mode, present dialogs as bottom sheets, add safe-area padding and `100dvh` to shell and auth pages, and add `viewport-fit=cover` and `interactive-widget=resizes-content` to the viewport meta tag.
- Render host-owned widget dialogs through `WidgetDialogHost` in the shell, close them on active tab or workspace changes, and keep their mobile presentation as bottom sheets; see [widget-dialogs.md](../../apps/showcase/docs/widget-dialogs.md).

## Alternatives considered

- **Render only the active tab or workspace** - rejected because hidden widgets must stay subscribed and keep local state.
- **Store full catalog-backed tab objects and reconcile them manually** - rejected because open tabs are a projection of ordered open app IDs and catalog cards, so derived tabs avoid copying server data and manual tab equality checks.
- **Keep a shell notice model isolated per tab** - rejected because no surface rendered it; transient user feedback uses the snackbar service on the active workspace.
- **Keep inactive panels offscreen or use retained messages or cross-window channels** - rejected because `hidden` and `inert` remove hidden UI from focus and accessibility trees while keeping subscriptions.
- **Add a tab `variant` or `kind` or separate tablists per group** - rejected because page-type names are app-specific and multiple tablists complicate keyboard navigation.
- **Add separate route components per app or leave the URL unchanged** - rejected because the shell would unmount and tabs would not be shareable.
- **Use the widget `type` as the route slug or map seeded tabs by name** - rejected because app names are the source of endpoints and can overlap seeded IDs.
- **Store layout or metadata in `localStorage` or a global store** - rejected because persisted state belongs in the backend and session state is route-scoped.
- **Keep Gridster fixed-height scrolling always or suppress its scrollbar** - rejected because widgets must fill the viewport height and the workspace must fit without scrolling by default.
- **Use upward or downward compaction** - rejected because upward compaction fights intentional placement and downward compaction blocks upward placement.
- **Make scrolling the only layout or store the layout mode per user** - rejected because viewport-fit stays the default and the mode is shared workspace configuration.
- **Key collapse state per placement, store it in workspace-widgets or preferences, or unmount collapsed bodies** - rejected because collapse is type-scoped, available to all roles, and must keep widget internals alive.
- **Reflow other widgets on collapse or keep drag enabled while collapsed** - rejected because it rewrites free placement gaps and complicates geometry.
- **Rescale Gridster columns on narrow viewports or enable Gridster mobile stacking** - rejected because persisted layouts would need migration and responsive navigation and controls would stay cramped.
- **Use native HTML5 drag and drop or add a drag library for menu placement** - rejected because native drag has inconsistent touch behavior and browser drag images, and pointer events already support the menu, grid preview, docked menu, and touch handle without a new dependency.
- **Insert compact stack drops at an exact card index** - rejected for this interaction because it would require shifting persisted layouts for surrounding cards; compact drops use normal placement and existing move controls.
- **Add a fourth touch density preset or force `maximum-scale=1`** - rejected because density presets are visual choices and disabling user zoom hurts accessibility.
- **Create a second Storybook target for `widget-frame`** - rejected because the shared Storybook already discovers widget libraries; widget remotes also use the shared catalog through their `storybook/` folders, see [ADR 0013](./0013-storybook-docs-and-widget-stories.md).
- **Maximize workspace widgets by opening a host dialog or temporarily resizing the Gridster item** - rejected because dialogs create transient `dialog:<uuid>` instances that drop placement state, while resizing Gridster items risks moving neighbors and persisting temporary layout changes.

## Consequences

- Users can open apps from cards and URLs, keep tabs and workspaces alive, drag and resize with Gridster, drag widgets from the menu onto the workspace, choose per-workspace fit or scroll layouts, and collapse widgets by type across placements.
- More remotes stay loaded, hidden grids recalculate on activation, and only the active tab and workspace are interactive or exposed to assistive technology.
- Fit mode displays saved gaps without compaction; scroll mode can place widgets below the viewport.
- Compact mobile mode switches from Gridster to a stacked feed with move-button reordering, and desktop layout data stays unchanged.
- Layout mode changes affect every user of a workspace, while collapse preferences survive widget removal until changed.
- Gridster widgets can maximize in place without remounting or changing saved layouts, while dialog windows keep their existing maximize behavior.

## References

- [ADR 0011](./0011-admin-only-shell-tabs-and-role-group-display.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [widget-dialogs.md](../../apps/showcase/docs/widget-dialogs.md)
- [app-channels.md](../../apps/showcase/docs/app-channels.md)
- [ADR 0012](./0012-widget-dialogs.md)
- [widget-frame.md](../../libs/widget-frame/docs/widget-frame.md)
- [styling.md](../styling.md)
- [design-system-styles.md](../../libs/design-system/styles/docs/design-system-styles.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- `apps/showcase/src/app/shell/shell.ts`
- `apps/showcase/src/app/features/workbench/workspace-page.ts`
- `apps/showcase/src/app/features/workbench/components/workspace-grid/`
- `apps/showcase/src/app/features/workbench/components/workspace-sidebar/workspace-sidebar.ts`
- `apps/showcase/src/app/core/state/widget-collapse.store.ts`
- `tests/shell/workbench-layout.spec.ts`
- `tests/shell/mobile.spec.ts`
