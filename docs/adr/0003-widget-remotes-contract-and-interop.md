# ADR 0003: Widget Remotes, Host Contract, and Interop

## Status

Accepted

## Scope

- `widget`
- `showcase`
- `design-system`
- `shared-state`
- `interop`
- `local-backend`

## Context

Each widget is an independently buildable and deployable Module Federation remote discovered at runtime with no static host imports.
The host and remotes must share one runtime so Angular, design system, and shared services keep a single instance.
Remotes need host identity, chrome inputs, state seeds, host intents, cross-widget messaging, app channels, host commands, and a versioned message catalog without importing host or peer widget code.
Message type, payload, capability metadata, and channel routing decisions evolved across several records and are consolidated here.

## Decision

### Module Federation remotes and shared runtime

- Package each widget as an Angular Module Federation remote under `apps/widgets/<domain>/<widget-group>/<widget>` exposing `./Widget` from `src/widget.ts` and `./Metadata` from `src/app/constants/<widget-name>.metadata.ts`, building `remoteEntry.js` to `dist/apps/widgets/<widget-name>/browser`.
- Discover widget types at runtime through `apps/showcase/public/module-federation.manifest.json` in local preview or the deployed catalogue, with no static widget lists or component imports in showcase.
- Give each remote a standalone preview shell and share federation configuration through `tools/module-federation`.
- Define `createSharedConfig()` in `tools/module-federation/shared.ts` and mark Angular, RxJS, `tslib`, `@shared-state/shared-state`, every `@design-system/*` package, and shared widget and service libraries as shared singletons with the `loaded-first` strategy.
- Register new cross-remote singleton packages in `createSharedConfig()` and supply Rspack overrides through `tools/module-federation/rspack.ts`.

### Widget host contract and state seeds

- Let `@shared-state/shared-state` own the generic typed widget contract under host contract `2.0.0`: content-only `WidgetHostInputs` (`WidgetInstanceInputs`, `appId`, optional `dialog` context, and required `onAction`), `WidgetAction` for content intents, `WidgetMetadata`, `WidgetFrameConfig`, `DEFAULT_WIDGET_FRAME_CONFIG`, `SharedStateService`, and host state seeds.
- Declare one signal input, `readonly host = input.required<WidgetHostInputs>()`, in every remote widget, and pass the flat contract as a single `host` entry from `RemoteWidget`.
- Provide `widgetHostIdentity(host)` returning `computed()` `appId`, `workspaceId`, and `widgetId` signals for shared state and interop identity.
- Keep `WidgetFrame` host-owned with explicit workspace, window, and preview variants because the frame owns presentation chrome plus loading, error, retry, move, maximize, and close state.
- Keep each widget's state interfaces, defaults, and type guards inside that remote, and keep `WidgetMetadata` and `isWidgetMetadata` in shared-state because metadata is the catalog contract.
- Keep `hideHeader` and `transparentBackground` as host frame configuration rather than widget chrome, and bump `WIDGET_HOST_CONTRACT_VERSION` to `2.0.0` for the content-only contract in step with `configuration/host/runtime-profile.json`.
- Resolve placement frame configuration as per-placement override, then widget metadata `frame` default, then `DEFAULT_WIDGET_FRAME_CONFIG`; the host always passes concrete booleans to `WidgetFrame`.
- Let widgets fall back to their own defaults when the host has no seed, keep `onAction` required, and give standalone previews a `host` object with preview identity and a no-op handler while the preview shell renders frame chrome from widget metadata.
- Pass IDs and read-only context instead of mutable objects, never import showcase code from a widget, and extend `WidgetAction` plus host handling for new intents.
- Keep `SharedStateService` as the non-persisted host seed store; persisted widget state is owned by the generic state service in [ADR 0007](./0007-state-persistence-auth-and-app-catalog.md).

### Interop library, message catalog, and host commands

- Create `libs/interop` as Nx project `interop`, package `@interop/interop`, tagged `type:util`, and registered in `createSharedConfig()`.
- Move app channel models, channel key resolution, message contracts, message catalog, `InteropService`, `injectInterop`, host command contracts, and `HostCommandService` into `@interop/interop`.
- Keep `WidgetAction`/`onAction`, widget metadata, `SharedStateService`, and grid state in `@shared-state/shared-state`; keep showcase-specific host adapters (`AppChannelStore`, `AppChannelPersistence`, `ShowcaseHostBridge`, `NavigationLockService`, `NotificationCenterService`, and UI) in showcase.
- Keep `libs/interop` free of design system UI, showcase routing, capabilities, and backend endpoint knowledge; move only pure host-agnostic helpers such as channel map parsing and serialization into it.
- Model message types with the `InteropMessageType` string enum and stable wire values (`message.info`, `message.warning`, `message.alert`, `research.instrument-selected.v1`), give every type its own payload interface and `InteropMessagePayloadMap` entry, and build `InteropMessage` and `InteropMessageEnvelope` from them.
- Add `INTEROP_MESSAGE_TYPES`, `INTEROP_TEXT_MESSAGE_TYPES`, `isInteropMessageType()`, `isTextInteropMessageType()`, `interopMessageText()`, `createInteropMessage()`, and payload validators such as `isResearchInstrumentSelectedPayload()`.
- Add an exhaustive `INTEROP_MESSAGE_CATALOG` typed by `InteropMessageType` with label, description, icon, and severity metadata, and use it as the source for messaging widget options and labels.
- Keep new payloads to identifiers only; widgets never publish holdings, ratings, exposures, or entitlements, and subscribers resolve identifiers through their own domain services.
- Model host commands with `HostCommandType`, per-command payload interfaces, `HostCommandPayloadMap`, and a discriminated union; expose `HostCommandService` with `connected`, `apps`, `navigationLocked`, and `execute(command)`, and return a typed failure when no host is connected.
- Add `HostCommandType.WidgetDialogOpen` with concrete `HostWidgetDialogOpenPayload` for host-owned widget dialog opening instead of a new interop message type, and keep optional dialog context on the content-only `WidgetHostInputs`; see [ADR 0012](./0012-widget-dialogs.md). Host contract `2.0.0` makes widget remotes content-only and moves frame ownership and frame actions to the host.
- Keep `InteropService` as the root singleton owning selections, publish-time routing, subscriptions, self-echo exclusion, and subscriber error isolation, and `injectInterop(identity)` as the widget client with `publish`, `subscribe`, `subscribeMany`, `subscribeAll`, reactive `selection`, and `DestroyRef` cleanup.
- Do not add broadcast or subscribe decorators; the typed service and builder cover lifecycle, lazy identity, and dynamic subscription sets.
- Document every message type and host command in `libs/interop/docs/` and enforce completeness with the `interop:check-docs` target.
- Extend `WidgetMetadata` with optional `publishes`, `subscribes`, `hostContractRange`, `requiredSingletons`, `stateSchemaVersion`, and `frame`, validated in `isWidgetMetadata()` and the data-only inventory; declare them in every widget metadata file and generator template.

### Channels and host behavior

- Model channel selection per app as `{ kind: "private" } | { kind: "shared", color }` with the five shared colours `red`, `amber`, `green`, `blue`, and `violet`.
- Resolve private selections to `private:<appId>:<workspaceId>` for publish and subscriber routing through `InteropService.channelKeyFor(appId, workspaceId)`, while shared colours resolve to `shared:<color>` app-wide; keep `private:<appId>` only for callers without a workspace ID.
- Keep the app channel selector controlling the app-level selection across its workspaces, persist selections per user in the local backend, and require the `switchAppChannel` capability granted only to `workspace-admin` with HTTP `403` on backend rejection.
- Isolate widget instances per placement, deliver messages from other instances of the same type, exclude self-echo by default, isolate subscriber errors, and clean up subscriptions with `DestroyRef`.
- Keep app-scoped channels as widget pub/sub and host commands as host control; register one `ShowcaseHostBridge` through the shell route providers, keep `WidgetAction` for per-widget content and notice intents, emit host frame actions directly from the host-owned frame, and target shell navigation through route-scoped shell stores.
- Keep notifications and navigation lock session-only: `NavigationLockService` blocks tab changes, app opening, URL and history changes, active-tab closing, and `app.open` from widgets, restores the canonical URL on blocked changes, allows closing inactive tabs and logout, and resets on logout; `NotificationCenterService` and `NotificationCenter` in `ds-tab-bar` provide unread counts, per-item mark-read and remove, mark all read, clear, and snackbar surfaces.

## Alternatives considered

- **Keep widgets as libraries compiled into showcase** - rejected because widgets could not deploy independently.
- **Use iframes or a runtime loader outside Module Federation** - rejected because shared singletons, typed inputs, and container loading come from Module Federation.
- **Let each remote bundle its own runtime or share only Angular and RxJS** - rejected because service and design system identity would duplicate.
- **Add separate per-presentation host fields for header and background mode** - rejected because two booleans in the shared chrome contract keep the additive host contract simple and let the frame own all visual treatment.
- **Keep one `host` contract as many separate inputs** - rejected because contract changes touched every remote and generator.
- **Put every widget's state interfaces or messages in shared-state** - rejected because the shared package would depend on every widget's domain.
- **Use an untyped event bus or DOM events** - rejected because the contract would lose type safety and discoverability.
- **Keep interop in `@shared-state/shared-state` or move showcase host logic into `libs/interop`** - rejected because the package should stay host-agnostic and showcase adapters depend on routing, capabilities, and UI.
- **Use message decorators or a shared generic payload** - rejected because the service already handles lifecycle and dynamic subscriptions, and dedicated payloads keep catalog completeness explicit.
- **Use one global `"private"` channel or app-only private keys** - rejected because private channels must isolate apps and workspaces in multi-workspace apps.
- **Store channel selections per workspace** - rejected because the selector models one app-level selection and shared colours are app-wide.
- **Route channel logic or host commands only in the host** - rejected because remotes could not publish, subscribe, or command the host without importing host code.
- **Persist navigation lock or notification history** - rejected because both stay session-only.

## Consequences

- Adding a widget remote requires discovery metadata and no host component import, and theme, density, and shared state propagate through one shared runtime.
- Each widget declares one host input, and adding contract fields only touches widgets that consume them.
- Cross-widget messaging, app channels, and host commands have one documented library home, and adding a message type updates enum, payload map, catalog, docs, capability metadata, and relevant widgets.
- Inactive tabs and workspaces stay mounted for live cross-app delivery, so more remotes stay loaded; session-only lock and notification state resets on logout and reload.
- Two discovery modes exist: local manifest preview and the data-only deployed catalogue in [ADR 0009](./0009-deployments-releases-and-compatibility.md).

## References

- [module-federation.md](../../apps/showcase/docs/module-federation.md)
- [widget-contract.md](../../libs/shared-state/docs/widget-contract.md)
- [widget-metadata.md](../../libs/shared-state/docs/widget-metadata.md)
- [libs/interop/docs/index.md](../../libs/interop/docs/index.md)
- [message-catalog.md](../../libs/interop/docs/message-catalog.md)
- [channels-and-messaging.md](../../libs/interop/docs/channels-and-messaging.md)
- [host-commands.md](../../libs/interop/docs/host-commands.md)
- [app-channels.md](../../apps/showcase/docs/app-channels.md)
- [host-commands.md](../../apps/showcase/docs/host-commands.md)
- [widget-dialogs.md](../../apps/showcase/docs/widget-dialogs.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [ADR 0012](./0012-widget-dialogs.md)
- [interop-manager skill](../../.agents/skills/interop-manager/SKILL.md)
- [interop-instructions.md](../../.github/instructions/interop-instructions.md)
- `tools/module-federation/shared.ts`
- `libs/interop/src/lib/messages/`
- `libs/interop/src/lib/runtime/interop.service.ts`
