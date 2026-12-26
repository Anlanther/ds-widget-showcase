# ADR 0030: Workspace-Scoped Private Channel Routing

## Status

Accepted

## Date

2026-12-26

## Scope

- `interop`
- `showcase`
- `state`

## Context

ADR 0023 deferred explicit workspace-level private routing until several independent research contexts must share one app.
Phase 4 seeds multi-workspace workflow apps such as `Research Task Routing`, whose workspaces need independent private widget context even though they share one app channel selector and app-level shared colour opt-in.
Resolving every private channel to `private:<appId>` lets widgets in two workspaces of the same app exchange messages by default, which weakens isolation for independent research contexts.
Shared colour channels intentionally span workspaces and apps, so private routing must change without changing shared colour behaviour or the persisted per-app selection shape.

## Decision

- Keep `AppChannelSelection` as per-app state: `{ kind: "private" }` or `{ kind: "shared", color }`.
- Change `resolveAppChannelKey(appId, selection, workspaceId)` so private selections resolve to `private:<appId>:<workspaceId>` when a workspace ID is supplied, while shared colour selections continue to resolve to `shared:<color>`.
- Keep the legacy `private:<appId>` key only for callers that omit a workspace ID; runtime publish and subscriber routing always supply sender and subscriber workspace IDs.
- Add `InteropService.channelKeyFor(appId, workspaceId)` and update publish delivery so both the publisher and each subscriber resolve their channel key from the current app selection plus their own workspace ID.
- Keep the app channel selector controlling the app selection across all workspaces so switching to a shared colour reroutes every workspace in the app together, and switching back to private isolates each workspace.
- Update channel selector labels and notices to say `Private (this workspace)` and describe workspace-local communication.
- Add a Playwright routing test against the debug bridge that proves private isolation across workspaces in one app and app-wide sharing after selecting a shared colour.

## Consequences

### Positive

- Multiple workspaces in one app can hold independent research contexts without sharing private messages.
- Shared colour channels remain an explicit app-level opt-in across workspaces and apps.
- Persisted app channel selections and the channel wire format stay compatible.

### Negative

- Consumers that display a private key must account for the workspace segment when formatting or debugging runtime channels.
- Widgets that need to communicate across workspaces in the same app must use a shared colour channel rather than the default private selection.

### Neutral

- `InteropService.publish` resolves keys per subscriber workspace at publish time, so switching workspaces or app selection requires no resubscription.
- Standalone previews and existing widgets keep using `injectInterop()` unchanged through their host workspace ID.

## Rejected alternatives

- **Keep `private:<appId>` and require one workspace per app** - rejected because multi-workspace workflow apps are now seeded and cannot stay isolated.
- **Store channel selections per workspace in `/api/me/app-channels`** - rejected because the app channel selector already models one app-level selection and shared colours are intentionally app-wide.
- **Include workspace ID in shared colour keys** - rejected because shared colours are the explicit cross-workspace and cross-app opt-in.
- **Rename or change `AppChannelSelection`** - rejected because persisted per-user selections and wire helpers are already stable.

## References

- [Channels and messaging](../../libs/interop/docs/channels-and-messaging.md)
- [Message catalog](../../libs/interop/docs/message-catalog.md)
- [App channels](../../apps/showcase/docs/app-channels.md)
- [State management](../../apps/showcase/docs/state-management.md)
- [ADR 0005](./0005-widget-contract-messaging-and-host-commands.md)
- [ADR 0023](./0023-versioned-interop-contracts-and-capability-metadata.md)
