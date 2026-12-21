# Interop Instructions

Use these rules whenever a task touches cross-widget messaging, app channels, message types, subscriptions, broadcasts, or widget-to-host commands.

- Route all cross-widget messaging, app channels, message catalog access, and widget-to-host commands through `@interop/interop`.
- Use `InteropMessageType`, `createInteropMessage`, `INTEROP_MESSAGE_CATALOG`, `INTEROP_MESSAGE_TYPES`, `isInteropMessageType`, `injectInterop`, and `InteropService` for widget messaging.
- Use `HostCommandType`, `HostCommandService`, and the typed `HostCommand` union for widget-to-host commands.
- Keep widget contracts, `WidgetAction` and `onAction`, widget metadata, non-persisted seed state, and generic persisted widget state contracts and services in `@shared-state/shared-state`.
- Keep showcase host adapters in `apps/showcase`: `AppChannelStore`, `AppChannelPersistence`, the channel selector, `ShowcaseHostBridge`, `NavigationLockService`, `NotificationCenterService`, and notification UI.
- Keep only pure host-agnostic helpers such as `parseAppChannelMap()` and `serializeAppChannelMap()` in `libs/interop`.
- Add a message type by updating the `InteropMessageType` enum, `INTEROP_MESSAGE_TYPES`, its payload interface and map entry, `INTEROP_MESSAGE_CATALOG` metadata, and `libs/interop/docs/message-catalog.md`; then run `npx nx run interop:check-docs`.
- Use `INTEROP_MESSAGE_CATALOG` for message labels, descriptions, icons, and severities; do not duplicate per-type maps in widgets.
- Use `createInteropMessage(type, payload)` for publishes and `subscribeMany()` for selectable subscription sets.
- Do not add `@Broadcast`, `@Subscribe`, or class decorators; use the typed service and client API.
- Do not import one widget remote from another or use DOM events for interop.
- Keep `@interop/interop` free of design system UI, showcase imports, routes, capabilities, and backend endpoint paths.
- Register shared interop runtime through `createSharedConfig()` in `tools/module-federation/shared.ts`.
- Load the `interop-manager` skill before changing interop contracts, catalog entries, host commands, or interop documentation.
