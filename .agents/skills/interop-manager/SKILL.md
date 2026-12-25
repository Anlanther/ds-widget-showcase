---
name: interop-manager
description: Owns the @interop/interop library and all cross-widget messaging, app channels, message catalogs, and widget-to-host commands. Covers adding message types, payload interfaces, and catalog metadata, using InteropService and injectInterop, host command enums and payloads, showcase host adapter boundaries, and catalog documentation checks. Use when adding or changing interop message types, payloads, channels, subscriptions, broadcasts, host commands, message catalog docs, or when working in libs/interop or with HostCommandService.
---

# Interop Manager

This skill owns `@interop/interop`, the single home for cross-widget messaging, app channels, and widget-to-host command contracts and runtime.
The guiding principle is that interop contracts and runtime stay shared and app-agnostic, while showcase-specific host adapters stay in `apps/showcase`.

Read `AGENTS.md` and `.github/instructions/interop-instructions.md` first.
Read `libs/interop/docs/index.md` and [ADR 0015](../../../docs/adr/0015-interop-library-and-message-catalog.md) before changing contracts, message types, or runtime behavior.
Read `apps/showcase/docs/app-channels.md` and `apps/showcase/docs/host-commands.md` when changing showcase host adapters.
Read `widget-manager` for widget component conventions and `state-management` for state ownership and persistence.
Docs and indexes belong to `doc-manager`, package READMEs to `readme-manager`, decision records to `adr-creator`, and skill changes to `skill-writer`.
Every path is relative to the project root.

## Index

Read only the files a step needs.

| File                                  | Read when                                                                                                                        |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `references/adding-a-message-type.md` | Adding or changing a message type, payload interface, catalog metadata, or catalog documentation.                                |
| `references/host-integration.md`      | Wiring or changing showcase channel persistence, host command handlers, or the boundary between interop and showcase host logic. |

## 1. Classify the change and check the boundary

- Message type or payload change: follow `references/adding-a-message-type.md`.
- App channel model, routing, or client change: work in `libs/interop/src/lib/channels`, `runtime`, and `messages`.
- Host command contract or service change: work in `libs/interop/src/lib/host-command`.
- Showcase host adapter, persistence, selector, navigation lock, or notification change: follow `references/host-integration.md`.
- Keep `WidgetAction` and `onAction` in `@shared-state/shared-state`; they are per-widget frame and notice intents, not interop pub/sub or host commands.
- Keep widget-specific state interfaces, defaults, types, and widget kind maps out of `libs/interop`.

## 2. Implement interop contracts and runtime

- Message types use the `InteropMessageType` string enum, one payload interface per type, `InteropMessagePayloadMap`, `InteropMessage`, and `InteropMessageEnvelope`.
- Host commands use the `HostCommandType` string enum, per-command payload interfaces, `HostCommandPayloadMap`, and `HostCommand` union.
- Keep existing wire values stable unless a deliberate migration is documented; add versioned wire values such as `research.instrument-selected.v1` instead of repurposing existing values.
- Export and call a runtime payload validator for structured payloads, such as `isResearchInstrumentSelectedPayload()`, at subscriber boundaries.
- Keep text-payload selectors on `INTEROP_TEXT_MESSAGE_TYPES` and `isTextInteropMessageType()`, and extend `interopMessageText()` for every new payload so generic subscribers can display it.
- Never publish holdings, ratings, exposures, or entitlements; publish identifiers and let each subscriber resolve data through its own domain service and access checks.
- Declare widget `publishes` and `subscribes` versioned wire values in widget metadata; composition validation checks required links against that metadata on save, and publish-time validation checks them again against the candidate environment catalogue where unavailable, restricted or incompatible references fail before partial publication; `npx nx run projects:check` verifies the values against the enum.
- Resolve private channels per app and workspace as `private:<appId>:<workspaceId>` through `resolveAppChannelKey(appId, selection, workspaceId)`, route subscribers by their own workspace ID through `InteropService.channelKeyFor()`, and keep shared colour selections app-wide as `shared:<color>`; see [ADR 0030](../../../docs/adr/0030-workspace-scoped-private-channel-routing.md).
- Keep `INTEROP_MESSAGE_CATALOG` exhaustive with `type`, `label`, `description`, `icon`, and one of the semantic severities `info`, `warning`, or `danger`.
- Do not import `@design-system/*` into `libs/interop`; catalog metadata stays design-system-agnostic.
- Keep `InteropService` as the root `@Service()` singleton owning app channel selections, workspace-aware publish-time routing, subscriptions, self-echo default exclusion, and error isolation.
- Keep `injectInterop` as the widget-scoped client with `publish`, `subscribe`, `subscribeMany`, `subscribeAll`, reactive `selection`, and `DestroyRef` cleanup.
- Use `createInteropMessage(type, payload)` instead of repeating publish switches, and `subscribeMany` instead of manual subscription arrays.
- Do not add `@Broadcast`, `@Subscribe`, or class decorators. Use the typed service and client API; [ADR 0015](../../../docs/adr/0015-interop-library-and-message-catalog.md) records the rejected decorator alternative.
- Register any new shared runtime package in `createSharedConfig()` in `tools/module-federation/shared.ts`, and keep `@interop/interop` shared as a singleton.

## 3. Apply the showcase host boundary

- Keep showcase host logic in `apps/showcase`: `AppChannelStore`, `AppChannelPersistence`, the channel selector and option constants, `ShowcaseHostBridge`, `NavigationLockService`, `NotificationCenterService`, and notification UI.
- Keep pure channel contract helpers such as `parseAppChannelMap` and `serializeAppChannelMap` in `libs/interop/src/lib/channels/channel-wire.ts`.
- When a host command changes, update `HostCommandType` and its payload in interop, update `ShowcaseHostBridge` to switch on the enum member, update `showcase-console` if the demo should expose it, and update both host command docs.
- Keep the no-host fallback returning `{ ok: false, reason }` for standalone remote previews.

## 4. Update documentation and agent guidance

- Document every message type in `libs/interop/docs/message-catalog.md` with its enum member, wire value, payload interface, payload shape, catalog metadata, and usage.
- Document every host command type in `libs/interop/docs/host-commands.md`.
- Update `libs/interop/docs/index.md` and `libs/interop/README.md` when files, behavior, or commands change.
- Update the root `docs/index.md`, `docs/workspace-projects/shared-libraries.md`, `docs/workspace.md`, showcase docs, widget docs, widget-kit grid docs, and tooling docs when package placement, API names, or links change.
- Update `.github/instructions/interop-instructions.md`, `AGENTS.md`, and related skills when conventions or boundaries change.
- Record a new decision with `adr-creator` instead of contradicting ADR 0015 silently.

## 5. Validate

1. Build the library and catalog documentation check:

    ```sh
    npx nx build interop
    npx nx run interop:check-docs
    npx nx run projects:check
    ```

2. Lint and build affected projects:

    ```sh
    npx nx run-many -t lint -p interop,shared-state,showcase,widgets-<name> --skip-nx-cache
    npx nx run-many -t build -p interop,shared-state,showcase,widgets-<name> --skip-nx-cache
    ```

3. Run the interop Playwright spec and the visual suite when rendered labels or layout changed:

    ```sh
    npx playwright test tests/interop.spec.ts
    npm run test:visual
    ```

4. Confirm message and host command docs cover every enum member, every wire value, and every payload interface.

## 6. Report

- The interop concern changed and whether host logic stayed in showcase.
- Files added, moved, or changed in `libs/interop`, `libs/shared-state`, `apps/showcase`, and affected widgets.
- Documentation, ADR, skill, and instruction updates.
- Validation commands run and any runtime or visual checks not run.
