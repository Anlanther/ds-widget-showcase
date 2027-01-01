---
name: interop-manager
description: Owns the @interop/interop library and all cross-widget messaging, app channels, message catalogs, and widget-to-host commands. Covers adding message types, payload interfaces, and catalog metadata, using InteropService and injectInterop, host command enums and payloads, showcase host adapter boundaries, and catalog documentation checks. Use when adding or changing interop message types, payloads, channels, subscriptions, broadcasts, host commands, message catalog docs, or when working in libs/interop or with HostCommandService.
---

# Interop Manager

This skill owns `@interop/interop`, the single home for cross-widget messaging, app channels, and widget-to-host command contracts and runtime.
The guiding principle is that interop contracts and runtime stay shared and app-agnostic, while showcase-specific host adapters stay in `apps/showcase`.

Read `AGENTS.md` and `.github/instructions/interop-instructions.md` first.
Read `libs/interop/docs/index.md` and [ADR 0003](../../../docs/adr/0003-widget-remotes-contract-and-interop.md) before changing contracts, message types, or runtime behavior.
Read `apps/showcase/docs/app-channels.md` and `apps/showcase/docs/host-commands.md` when changing showcase host adapters.
Read `widget-manager` for widget component conventions and `state-management` for state ownership and persistence.
Host-side adapter, host UI and host feature implementation belong to `showcase-host-manager`.
Docs and indexes belong to `doc-manager`, package READMEs to `readme-manager`, decision records to `adr-creator`, and skill changes to `skill-writer`.
Every path is relative to the project root.

## Index

Read only the files a step needs.

| File                                  | Read when                                                                                                                                                      |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `references/adding-a-message-type.md` | Adding or changing a message type, payload interface, catalog metadata, or catalog documentation.                                                              |
| `references/host-integration.md`      | Wiring or changing showcase channel persistence, host command handlers, or the boundary between interop and showcase host logic.                               |
| `references/channel-topology.md`      | Choosing channel topology, checking private versus shared routing, workspace activation, cross-workspace delivery, audit requirements or denied-action events. |

## 1. Classify the change and check the boundary

- Message type or payload change: follow `references/adding-a-message-type.md`.
- App channel model, routing, or client change: work in `libs/interop/src/lib/channels`, `runtime`, and `messages`.
- Channel topology, private versus shared routing, workspace activation, cross-workspace delivery, audit requirements or denied-action events: follow `references/channel-topology.md`.
- Host command contract or service change: work in `libs/interop/src/lib/host-command`.
- Showcase host adapter, persistence, selector, navigation lock, or notification change: follow `references/host-integration.md`.
- Keep `WidgetAction` and `onAction` in `@shared-state/shared-state`; they are per-widget content and notice intents, not interop pub/sub or host commands. Host frame actions such as edit, remove, collapse, close, and maximize are emitted directly by the host-owned frame.
- Keep widget-specific state interfaces, defaults, types, and widget kind maps out of `libs/interop`.

## 2. Implement interop contracts and runtime

- Keep `HostAccessPolicy` and `HostAccessTargets` in `libs/interop/src/lib/host-access/host-access.model.ts` aligned with access policy fields, including widget `features` and feature definition targets, when admin editing surfaces are bridged through `HostAccessAdminService`.

Follow `.github/instructions/interop-instructions.md` for message types, payloads, catalog metadata, versioned wire values, channel keys, host commands and runtime boundaries.
Open `references/adding-a-message-type.md` for the ordered file-by-file checklist when adding a message type.
Keep contract types and runtime in `libs/interop/src/lib/` and keep `INTEROP_MESSAGE_CATALOG` exhaustive with `type`, `label`, `description`, `icon` and severity metadata.
Keep `InteropService` as the root `@Service()` singleton and `injectInterop` as the widget-scoped client with `publish`, `subscribe`, `subscribeMany`, `subscribeAll`, reactive `selection` and `DestroyRef` cleanup.
Register any new shared runtime package in `createSharedConfig()` in `tools/module-federation/shared.ts`, and keep `@interop/interop` shared as a singleton.

## 3. Apply the showcase host boundary

- Keep showcase host logic in `apps/showcase`: `AppChannelStore`, `AppChannelPersistence`, the channel selector and option constants, `ShowcaseHostBridge`, `NavigationLockService`, `NotificationCenterService`, and notification UI.
- Keep pure channel contract helpers such as `parseAppChannelMap` and `serializeAppChannelMap` in `libs/interop/src/lib/channels/channel-wire.ts`.
- When a host command changes, update `HostCommandType` and its payload in interop, update `ShowcaseHostBridge` to switch on the enum member, update `showcase-console` if the demo should expose it, and update both host command docs.
- `HostCommandType.WidgetDialogOpen` (`widget.openDialog`) delegates to the showcase route-scoped `WidgetDialogStore`; the host validates payloads including `movable` and `confirmClose`, requires an active workspace, resolves targets by `widgetType` through `WidgetCatalog`, checks access, and renders the target with `RemoteWidget` in a host-owned headerless `ds-dialog` and window frame. Do not add an interop message type for dialog opening; publish a separate domain message when widgets need the selected record.
- Keep `WidgetDialogStore`, `WidgetDialogHost`, `WidgetDialogWindow`, and `WidgetDialogCloseConfirm` in showcase because target resolution, active-workspace policy, transient `dialog:<uuid>` cleanup, movement, close confirmation, and resizable dialog presentation depend on host navigation, access, state stores, and UI.
- Keep the no-host fallback returning `{ ok: false, reason }` for standalone remote previews.
  `showcase-host-manager` owns host-side adapter, host UI and host feature implementation in `apps/showcase`; this skill owns the interop contracts, host command enum and payloads, message catalog and shared docs, and coordinates host-side changes with it.

## 4. Update documentation and agent guidance

- Document every message type in `libs/interop/docs/message-catalog.md` with its enum member, wire value, payload interface, payload shape, catalog metadata, and usage.
- Document every host command type in `libs/interop/docs/host-commands.md`.
- Update `libs/interop/docs/index.md` and `libs/interop/README.md` when files, behavior, or commands change.
- Update the root `docs/index.md`, `docs/workspace-projects/shared-libraries.md`, `docs/workspace.md`, showcase docs, widget docs, widget-kit grid docs, and tooling docs when package placement, API names, or links change.
- Update `.github/instructions/interop-instructions.md`, `AGENTS.md`, and related skills when conventions or boundaries change.
- Document widget dialog host command validation, target resolution, active-workspace behavior, optional `host().dialog.context`, and transient cleanup in `libs/interop/docs/host-commands.md`, `libs/shared-state/docs/widget-contract.md`, and `apps/showcase/docs/widget-dialogs.md`.
- Record a new decision with `adr-creator` instead of contradicting ADR 0003 silently.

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
    npx playwright test tests/interop/interop.spec.ts
    npm run test:visual
    ```

4. Confirm message and host command docs cover every enum member, every wire value, and every payload interface.
5. Run `showcase-rubric` when the interop change completes an app, workspace, widget, shared package or service change, and include its scores and core or owner requests in the report.

## 6. Report

- The interop concern changed and whether host logic stayed in showcase.
- Files added, moved, or changed in `libs/interop`, `libs/shared-state`, `apps/showcase`, and affected widgets.
- Documentation, ADR, skill, and instruction updates.
- Validation commands run and any runtime or visual checks not run.
