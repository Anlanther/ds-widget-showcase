# ADR 0015: Interop Library and Message Catalog

## Status

Accepted

## Date

2026-12-21

## Scope

- `interop`
- `shared-state`
- `showcase`
- `widget`
- `workspace`

## Context

Cross-widget messaging, app channel selection, and host commands lived in `@shared-state/shared-state` alongside widget contracts, metadata, shared widget state, and grid state.
That package had grown to own unrelated runtime services and contracts, so interop behavior was harder to discover and the package no longer had a single clear responsibility.
Message types used a string tuple, a shared mapped payload type, and repeated label, description, icon, and badge variant maps in the three messaging widgets.
Adding a message type required editing every widget that rendered options or labels, and the message contract had no single documentation page that listed every type and payload shape.
The interop runtime, channel state, and client were also mixed with host command types in one package, making the host-remote communication surface harder to scan.
The user requested a dedicated library named `interop`, documentation for every message type, an enum and specific payload shape for every type, consideration of decorators for broadcasts and subscriptions, a decision about whether showcase host logic belongs in the library, and skill and instruction support.
The user confirmed that host commands move to the new library, `WidgetAction` stays in `shared-state`, decorators are not implemented, showcase host logic stays in `showcase` except for pure helpers, and the package is named `@interop/interop`.

## Decision

### Dedicated interop library and boundaries

- Create `libs/interop` as Nx project `interop`, published as `@interop/interop`, tagged `type:util`, and registered as a shared singleton in `tools/module-federation/shared.ts`.
- Move app channel models, channel key resolution, channel labels, channel map parsing and serialization, message contracts, message catalog, `InteropService`, `injectInterop`, host command contracts, and `HostCommandService` into `@interop/interop`.
- Keep widget contracts, `WidgetAction` and `onAction`, widget metadata, `SharedStateService`, and grid state in `@shared-state/shared-state`.
- Keep showcase host integration in `apps/showcase`: `AppChannelStore`, `AppChannelPersistence`, the channel selector and its UI constants, `ShowcaseHostBridge`, `NavigationLockService`, `NotificationCenterService`, and notification UI.
- Move only pure, host-agnostic helpers into `interop`, including `parseAppChannelMap` and `serializeAppChannelMap`.
- Keep `libs/interop` free of design system UI, showcase services, routes, capabilities, and backend endpoint knowledge so it stays usable by both the host and widget remotes.

### Message catalog and host command types

- Model message types with the `InteropMessageType` string enum, preserving existing wire values `message.info`, `message.warning`, and `message.alert`.
- Give every message type its own payload interface and `InteropMessagePayloadMap` entry, and build `InteropMessage` and `InteropMessageEnvelope` from the enum and payload map.
- Add `INTEROP_MESSAGE_TYPES`, `isInteropMessageType()`, and `createInteropMessage()` helpers so widgets do not need repeated switch statements or manual validation loops.
- Add an exhaustive `INTEROP_MESSAGE_CATALOG` typed by `InteropMessageType` with label, description, icon, and semantic severity metadata, and use it as the source for messaging widget options and display labels instead of duplicated per-widget maps.
- Model host commands with the `HostCommandType` string enum, per-command payload interfaces, `HostCommandPayloadMap`, and a `HostCommand` union built from them.
- Document every message type in `libs/interop/docs/message-catalog.md` with enum member, wire value, payload interface, payload shape, catalog metadata, and usage.
- Document every host command type in `libs/interop/docs/host-commands.md`.
- Add the `interop:check-docs` target to verify that every enum member, wire value, and payload interface appears in its catalog document.

### Runtime client and no decorators

- Keep `InteropService` as the root shared singleton that owns app channel selections, publish-time routing, subscription storage, self-echo exclusion, and subscriber error isolation.
- Keep `injectInterop(identity)` as the widget-scoped client with `publish`, `subscribe`, `subscribeMany`, `subscribeAll`, reactive `selection`, and `DestroyRef` cleanup.
- Add `subscribeMany()` so widgets with dynamic subscription sets, such as `receive-message`, use one cleanup handle instead of manual subscription arrays.
- Do not add `@Broadcast`, `@Subscribe`, or class decorators.
- Reject decorators because the service already centralizes routing, lifecycle, lazy identity resolution, and cleanup, while decorators add metadata storage, prototype scanning, and reflection-like behavior to Angular components.
- Reject decorators because static subscription decorators cannot express the dynamic subscription set in `receive-message`, and a broadcast decorator would hide side effects and add little type safety over `createInteropMessage()` plus explicit `publish()`.
- A future optional decorator layer may be added on top of the same runtime if a concrete need appears, without changing the service API.

### Documentation, instruction, and skill support

- Add the `interop-manager` skill with references for adding message types and wiring host integration.
- Add `.github/instructions/interop-instructions.md` and update `AGENTS.md`, Angular instructions, and related skills to point at `@interop/interop`.
- Update documentation indexes, workspace project references, showcase and widget documentation, and inbound links to the moved channel and host command documents.
- Add a focused Playwright interop spec covering message delivery, self-echo exclusion, private channel isolation, and channel switching.

## Alternatives considered

- **Keep interop in `@shared-state/shared-state`** - rejected because the package mixed widget contracts, shared state, grid state, messaging, and host commands, which obscured ownership and discoverability.
- **Move showcase host logic into `libs/interop`** - rejected because `AppChannelStore`, `ShowcaseHostBridge`, the channel selector, navigation lock, and notifications depend on showcase routing, access capabilities, backend endpoints, and design system UI; moving them would invert dependencies or make the shared singleton package host-specific.
- **Use `@Broadcast` and `@Subscribe` decorators** - rejected because the typed client already handles lifecycle and cleanup, decorators add reflection-style indirection, and static decorators cannot model runtime subscription sets; the typed builder and client helpers remove the repeated code without hidden behavior.
- **Keep string tuple message types and one shared payload shape** - rejected because the user required an enum and specific payload shape for every type, and dedicated interfaces make future payload changes and catalog completeness explicit.
- **Keep per-widget message label and badge maps** - rejected because they duplicated the catalog and drifted whenever a message type was added.
- **Keep hand-maintained catalog documentation only** - rejected because a new enum member could ship without documentation; the `check-docs` target makes the invariant checkable.
- **Move `WidgetAction` and `onAction` to `interop`** - rejected because they are part of the per-widget frame and notice input contract in `shared-state`, not cross-widget pub/sub or host commands.
- **Create a separate library for host commands** - rejected because host commands and messaging are both host-remote interop concerns and are easier to discover together under `interop`.

## Consequences

### Positive

- Cross-widget messaging, app channels, and host commands have one clear library and documentation home.
- Every message type has a discoverable enum member, dedicated payload interface, catalog metadata entry, and documented contract.
- Widgets no longer duplicate message labels, descriptions, options, or publish switches.
- `shared-state` returns to owning widget contracts, metadata, shared widget state, and grid state only.
- Showcase host adapters remain thin and app-specific while sharing generic helpers and runtime through one singleton package.
- The catalog check and interop Playwright spec guard documentation completeness and messaging behavior.

### Negative

- `shared-state` and every widget that uses the interop client must update imports and type names from `Widget*` to `Interop*`.
- New message types require edits to the enum, payload map, catalog metadata, documentation, and any widget that should publish or subscribe to the type.
- `@interop/interop` must stay added to `createSharedConfig()` so the host and remotes share one runtime instance.
- Moving channel and host command docs requires maintaining inbound links across showcase, widget, workspace, and decision documentation.

### Neutral

- `WidgetAction` and `onAction` remain in `shared-state` while all other host-remote communication lives in `interop`.
- The service-first client API is intentionally smaller than a decorator-based API; widget code remains explicit about when it publishes and subscribes.
- `libs/interop` adds one more `type:util` project to the workspace while all existing dependency boundary tags continue to allow it.

## References

- [libs/interop/docs/index.md](../../libs/interop/docs/index.md)
- [libs/interop/docs/message-catalog.md](../../libs/interop/docs/message-catalog.md)
- [libs/interop/docs/channels-and-messaging.md](../../libs/interop/docs/channels-and-messaging.md)
- [libs/interop/docs/host-commands.md](../../libs/interop/docs/host-commands.md)
- [libs/shared-state/docs/widget-contract.md](../../libs/shared-state/docs/widget-contract.md)
- [apps/showcase/docs/app-channels.md](../../apps/showcase/docs/app-channels.md)
- [apps/showcase/docs/host-commands.md](../../apps/showcase/docs/host-commands.md)
- [ADR 0003: Workspace Dependency Boundaries](./0003-workspace-dependency-boundaries.md)
- [ADR 0004: Widget Remotes and Shared Runtime](./0004-widget-remotes-and-shared-runtime.md)
- [ADR 0005: Widget Contract, Messaging, and Host Commands](./0005-widget-contract-messaging-and-host-commands.md)
- [ADR 0010: State Management, Persistence, and Debugging](./0010-state-management-persistence-and-debugging.md)
- [interop-manager skill](../../.agents/skills/interop-manager/SKILL.md)
- `libs/interop/src/lib/messages/message-type.ts`
- `libs/interop/src/lib/messages/message-payloads.ts`
- `libs/interop/src/lib/messages/message-catalog.ts`
- `libs/interop/src/lib/runtime/interop.service.ts`
- `libs/interop/src/lib/runtime/interop-client.ts`
- `libs/interop/src/lib/host-command/host-command.model.ts`
- `libs/interop/src/lib/host-command/host-command.service.ts`
- `libs/interop/scripts/check-message-docs.mjs`
