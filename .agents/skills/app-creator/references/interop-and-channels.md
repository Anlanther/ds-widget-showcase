# Interop and Channels

Use this reference when defining app events, publishers, subscribers or channel requirements.
Load `interop-manager` for contract changes and read `.agents/skills/interop-manager/references/channel-topology.md` for detailed channel guidance.

## Typed contracts

- No free-form topic strings exist. Every event is an `InteropMessageType` enum member.
- Each message type has a versioned wire value, payload interface, optional runtime validator, catalog metadata and widget metadata `publishes` and `subscribes`.
- Keep existing wire values stable unless a deliberate migration is documented.
- `INTEROP_MESSAGE_CATALOG` is exhaustive by type and includes label, description, icon and severity.
- Adding or changing a message type delegates to `interop-manager` and requires `npx nx run interop:check-docs`.
- Widget metadata declares versioned `publishes` and `subscribes` for every widget that uses the message type.

## Payload rules

- Keep payloads minimal and identifier-based.
- Publish event intent and IDs, not full entity records.
- Never publish holdings, ratings, exposures, entitlements, compensation data or other sensitive fields on the bus.
- Subscribers resolve detail through their own service and access checks.
- Validate untrusted structured payloads with a payload validator before using their fields.

## Runtime usage

- Widgets use `injectInterop({ appId, workspaceId, widgetId })` with `publish`, `subscribe`, `subscribeMany` or `subscribeAll`.
- A widget does not receive its own published messages by default.
- Subscriber errors are isolated.
- Subscriptions clean up through `DestroyRef`.
- Use `HostCommandService` and `HostCommandType` for host capabilities such as navigation, notifications and widget dialogs.
- `HostCommandType.WidgetDialogOpen` opens a widget in a host-owned dialog and does not add an interop message type.

## Channel model

- Each app has one active channel selection per user.
- `private` is the default and resolves to `private:<appId>:<workspaceId>`, isolating workspaces within the app.
- Shared colour channels are `red`, `amber`, `green`, `blue` and `violet`, resolve to `shared:<color>`, apply to all workspaces of the app, and also match any other app using the same colour.
- Channel selection is per-user backend state at `/api/me/app-channels`, not part of the app seed.
- Switching requires `switchAppChannel`, currently granted only to `workspace-admin`.
- There is no app-private cross-workspace channel mode today.
- `resolveAppChannelKey` has a `private:<appId>` fallback when no workspace ID is supplied, but the runtime always supplies workspace IDs.

## Activation and keep-alive

- Workspace grids defer mounting widgets until the workspace has been activated at least once.
- Open app tabs and visited workspaces stay mounted and keep subscriptions alive.
- Closing an app tab destroys widgets and subscriptions.
- Widgets in unvisited workspaces miss earlier events.
- Cross-workspace delivery depends on the channel selection and on widgets already being mounted.

## Cross-workspace GAP options

When a workflow expects events to reach widgets in other workspaces, raise a GAP and present these options:

1. Keep workspaces self-contained on private channels and redesign interactions.
2. Use a shared colour channel with the admin switch, per-user selection and cross-app leakage caveat.
3. Propose an app-scoped cross-workspace channel mode as a platform change and ADR.

## Audit and denied-action GAPs

Persistent cross-role audit logging and denied-action events are not current platform features.
A messaging logger widget is not equivalent to a persisted audit log and cannot record actions that were never published.
Raise these as platform GAPs and do not invent audit infrastructure inside widgets.
