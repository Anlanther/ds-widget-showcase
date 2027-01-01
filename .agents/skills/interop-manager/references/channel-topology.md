# Channel Topology

Use this reference when choosing channel behavior, checking cross-workspace delivery or recording channel, audit or denied-action GAPs.

## Channel model

- Each app has one active channel selection per user.
- `AppChannelSelection` is `{ kind: "private" }` or `{ kind: "shared", color }` where color is `red`, `amber`, `green`, `blue` or `violet`.
- Private is the default and resolves to `private:<appId>:<workspaceId>`, isolating workspaces inside the same app.
- Shared colours resolve to `shared:<color>`, apply to all workspaces of the app, and also match any other app that selected the same colour.
- `resolveAppChannelKey` has a `private:<appId>` fallback when no workspace ID is supplied, but host runtime always supplies sender and subscriber workspace IDs.
- Channel selection is per-user state at `/api/me/app-channels`, not part of the app seed.
- Switching requires `switchAppChannel`, currently granted only to `workspace-admin`.
- There is no app-private cross-workspace channel mode.

## Routing behavior

- `InteropService.publish` resolves the sender channel key at publish time.
- Subscribers receive a message only when their resolved channel key equals the sender key and the message type matches.
- A widget instance does not receive its own published messages by default.
- Subscriber handler errors are isolated.
- Subscriptions clean up through `DestroyRef`.

## Workspace activation and keep-alive

- Workspace grids defer mounting widgets until the workspace has been activated at least once.
- Open app tabs and visited workspaces stay mounted and keep subscriptions alive.
- Closing an app tab destroys widgets and subscriptions.
- Widgets in unvisited workspaces miss earlier events.
- Cross-workspace delivery therefore depends on channel selection and on subscribers already being mounted.

## Cross-workspace decision options

When a workflow expects messages across workspaces, record a GAP and present:

1. Keep workspaces self-contained on private channels and redesign the interaction.
2. Use a shared colour channel with the admin switch, per-user selection and cross-app leakage caveat.
3. Propose an app-scoped cross-workspace channel mode as a platform change with an ADR.

Do not silently change private channel semantics; ADR 0003, docs and tests depend on workspace isolation.

## Audit and denied-action GAPs

- There is no persisted cross-role audit log of all interop events.
- There is no typed `permission:denied` message or platform denied-action event.
- `message-logger` subscribes to all message types on its active channel, but it is not a persisted audit store and cannot see events from other workspaces on private channels or actions that were never published.
- Raise audit and denied-action requirements as platform GAPs and do not invent hidden side channels in widgets.
