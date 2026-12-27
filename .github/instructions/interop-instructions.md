# Interop Instructions

Use these rules whenever a task touches cross-widget messaging, app channels, message types, subscriptions, broadcasts, or widget-to-host commands.

- Route all cross-widget messaging, app channels, message catalog access, and widget-to-host commands through `@interop/interop`.
- Use `InteropMessageType`, `createInteropMessage`, `INTEROP_MESSAGE_CATALOG`, `INTEROP_MESSAGE_TYPES`, `isInteropMessageType`, `injectInterop`, and `InteropService` for widget messaging.
- Use `INTEROP_TEXT_MESSAGE_TYPES` and `isTextInteropMessageType()` for generic text-message selectors, and `interopMessageText()` for display summaries of any catalog message.
- Use `HostCommandType`, `HostCommandService`, and the typed `HostCommand` union for widget-to-host commands.
- Open another widget in a host-owned dialog only through `HostCommandType.WidgetDialogOpen` with wire value `widget.openDialog`; target the widget by stable `widgetType` from `WidgetMetadata.type`, do not add an interop message type for dialog opening, and publish a separate domain message when widgets need the selected record.
- Keep host command payload validation in the showcase host adapter: validate `widgetType`, bounded `title`, flat bounded string `context`, finite positive `size`, and optional boolean `movable` and `confirmClose`, require an active workspace, reject missing, disabled, or hidden targets with `{ ok: false, reason }`, and allow locked targets read-only.
- Render widget dialogs through a host-owned headerless `ds-dialog` and window frame; `movable` defaults to true, `confirmClose` defaults to false, and programmatic closes bypass confirmation.
- Document every host command in `libs/interop/docs/host-commands.md`, including target resolution, validation, and active-workspace behavior, and keep host commands distinct from pub/sub messages in `INTEROP_MESSAGE_CATALOG`.
- Keep widget content contracts, `WidgetAction` and `onAction`, widget metadata, non-persisted seed state, and generic persisted widget state contracts and services in `@shared-state/shared-state`; host frame actions are emitted directly by the host-owned frame, not through `WidgetAction`.
- Keep showcase host adapters in `apps/showcase`: `AppChannelStore`, `AppChannelPersistence`, the channel selector, `ShowcaseHostBridge`, `NavigationLockService`, `NotificationCenterService`, and notification UI.
- Keep only pure host-agnostic helpers such as `parseAppChannelMap()` and `serializeAppChannelMap()` in `libs/interop`.
- Add a message type by updating the `InteropMessageType` enum, `INTEROP_MESSAGE_TYPES` (and `INTEROP_TEXT_MESSAGE_TYPES` only when the payload carries `text`), its payload interface, runtime payload validator when structured, map entry, `INTEROP_MESSAGE_CATALOG` metadata, `interopMessageText()`, and `libs/interop/docs/message-catalog.md`; then run `npx nx run interop:check-docs`.
- Version new wire values such as `research.instrument-selected.v1` instead of reusing or overloading `message.info`; keep existing wire values stable unless a documented migration changes them.
- Validate structured payloads at subscriber boundaries with their exported type guard, and never publish holdings, ratings, exposures, or entitlements; publish identifiers and let each subscriber resolve data through its own domain service and access checks.
- Declare each widget's versioned `publishes` and `subscribes` wire values in its metadata file; `npx nx run projects:check` verifies them, composition save validation checks required links against them, and publish-time validation checks them again against the candidate environment catalogue before recording a publication.
- Use `INTEROP_MESSAGE_CATALOG` for message labels, descriptions, icons, and severities; do not duplicate per-type maps in widgets.
- Use `createInteropMessage(type, payload)` for publishes and `subscribeMany()` for selectable subscription sets.
- Do not add `@Broadcast`, `@Subscribe`, or class decorators; use the typed service and client API.
- Do not import one widget remote from another or use DOM events for interop.
- Keep `@interop/interop` free of design system UI, showcase imports, routes, capabilities, and backend endpoint paths.
- Register shared interop runtime through `createSharedConfig()` in `tools/module-federation/shared.ts`.
- Keep channel selections per app, resolve private channels per app and workspace as `private:<appId>:<workspaceId>`, and keep shared colour selections app-wide as `shared:<color>`; route subscribers with their own workspace ID through `InteropService.channelKeyFor()`, and follow [ADR 0003](../../docs/adr/0003-widget-remotes-contract-and-interop.md).
- Load the `interop-manager` skill before changing interop contracts, catalog entries, host commands, or interop documentation.
