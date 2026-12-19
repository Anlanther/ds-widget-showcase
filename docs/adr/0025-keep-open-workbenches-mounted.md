# ADR 0025: Keep Open Workbenches Mounted

## Status

Accepted

## Date

2026-12-19

## Scope

- `showcase`
- `widget`

## Context

The showcase shell rendered only the active workspace tab with `@if`, and `WorkspacePage` rendered only the active workspace grid.
Switching tabs or workspaces destroyed the previous widget components, which also removed their subscriptions and reset their local state.
Cross-app channel communication needs widgets in another open app to receive live messages while the user is viewing a different app.
Cross-workspace communication inside one app has the same requirement for widgets placed in other workspaces.
The user chose to keep open tabs or workspaces mounted and hidden rather than using retained messages or live-only delivery.

## Decision

Render every open workspace tab's `WorkspacePage` at once in `AppShell` and keep non-active tabs mounted but hidden.
Hide inactive tab panels with the native `hidden` attribute and `inert`, and hide the whole workspace panel container while the Apps or My Apps page is active without destroying its child pages.
Render every workspace grid of a workspace page at once and hide inactive grids with `hidden` and `inert`, so switching workspaces only toggles visibility.
Add an `active` input to `WorkspaceGrid` and recalculate the Gridster layout when a hidden grid becomes visible, because Gridster initializes with zero dimensions while hidden.
Keep the visible workbench notice isolated so hidden workbench pages cannot overwrite the active workbench notice.
Keep closing an app tab as the lifecycle boundary that destroys its workspace page, unsubscribes its widgets, and resets their local state.
Update the documented state lifetime so widget local state survives tab and workspace switches and resets on tab close or page reload.

## Alternatives considered

- **Render only the active tab and workspace and rely on retained messages** - considered earlier, but rejected by the user decision to keep open tabs and workspaces mounted and hidden.
- **Use route reuse or keep-alive routing with separate route components** - rejected because the shell already stays mounted under one wildcard route, and app tabs are dynamic runtime state rather than static routes.
- **Keep only the active app mounted and use `BroadcastChannel` across browser windows** - rejected because the requirement targets apps open in the same showcase session and would add cross-window transport without solving hidden workspace widgets.
- **Keep only the active workspace mounted within a tab** - rejected because widgets placed in different workspaces of the same app also need to stay subscribed.
- **Keep all widgets mounted and visible but offscreen with layout dimensions** - rejected because native `hidden` and `inert` keep hidden UI out of focus order and the accessibility tree; explicit Gridster resize on activation handles the layout.

## Consequences

- Widgets in open apps and all workspaces of an app stay subscribed and receive live channel messages while hidden.
- Messages sent to an app that is open but not active are visible when the user switches to that app.
- Widget local state survives tab and workspace switches and resets only when the tab closes or the page reloads.
- Only the active tab and workspace are interactive or exposed to assistive technology.
- More widget remotes stay loaded at once, and hidden Gridster grids rely on resize recalculation when shown.
- This refines the session lifetime behavior described in ADR 0012 and ADR 0018 without superseding them.

## References

- [ADR 0012: Use Gridster2 and WorkbenchStore](./0012-use-gridster2-and-workbench-store.md)
- [ADR 0018: Open Apps as Route-Addressable Tabs](./0018-open-apps-as-route-addressable-tabs.md)
- [ADR 0024: Widget Pub/Sub Channels with Typed Messages](./0024-widget-pubsub-channels-with-typed-messages.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [apps-directory.md](../../apps/showcase/docs/apps-directory.md)
- `apps/showcase/src/app/shell/shell.html`
- `apps/showcase/src/app/features/workbench/workspace-page.html`
- `apps/showcase/src/app/features/workbench/components/workspace-grid/workspace-grid.ts`
