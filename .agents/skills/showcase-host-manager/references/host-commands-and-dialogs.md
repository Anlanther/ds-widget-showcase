# Host Commands and Dialogs

Use this reference when changing `ShowcaseHostBridge`, host command behavior, navigation lock, notifications, widget dialogs, or the access admin bridge.

## Boundary with interop-manager

`interop-manager` owns `@interop/interop`, the message catalog, channel behavior, `HostCommandService`, `HostCommandType`, host command payload types and the shared interop documentation.
`showcase-host-manager` owns the host-side handlers, host feature state, route-scoped stores and user-facing behavior in `apps/showcase`.
Change the shared contract with `interop-manager` first, then implement and document the host side.

## Surfaces and key paths

| Surface | Read first | Key paths |
| --- | --- | --- |
| Host command bridge and command behavior | `apps/showcase/docs/host-commands.md`, `libs/interop/docs/host-commands.md`, ADR 0003 | `apps/showcase/src/app/core/host/showcase-host-bridge.ts` |
| Navigation lock | `apps/showcase/docs/host-commands.md` | `src/app/core/state/navigation-lock.service.ts`, `src/app/shell/state/shell-navigation.store.ts` |
| Notifications | `apps/showcase/docs/host-commands.md` | `src/app/core/state/notification-center.service.ts`, `src/app/shell/components/notification-center/**` |
| Widget dialogs | `apps/showcase/docs/widget-dialogs.md`, `libs/interop/docs/host-commands.md`, ADR 0012 | `src/app/features/workbench/state/widget-dialog/**`, `src/app/features/workbench/components/widget-dialog/**` |
| Access admin bridge | `apps/showcase/docs/host-commands.md`, `apps/showcase/docs/access-rules.md` | `ShowcaseHostBridge`, `HostAccessAdminService` integration; coordinate `access-manager` |

## Change checklist

- Validate payloads and return `{ ok: false, reason }` for failed or unavailable host commands.
- Preserve access checks, navigation lock behavior and visible, locked, hidden and read-only semantics; never bypass backend authorization.
- Keep `HostCommandType.WidgetDialogOpen` (`widget.openDialog`) as the only dialog opening command; do not add an interop message type for dialog opening.
- Keep widget dialog instances transient with synthetic `dialog:<uuid>` identities, active-workspace checks, target resolution by `widgetType` through `WidgetCatalog`, resizing and maximize behavior, close confirmation, and cleanup of shared state and persisted slices.
- Keep standalone remote previews working with no host connected; they receive failed command results instead of host code.
- Update both `libs/interop/docs/host-commands.md` and `apps/showcase/docs/host-commands.md` when a host command changes, and update `apps/showcase/docs/widget-dialogs.md` for dialog behavior.
- Run `npx nx run interop:check-docs`, targeted interop or dialog specs, and `npx nx build showcase`.
- Update `showcase-console` demo coverage through `widget-manager` when a host command change should be demonstrated.

## Boundaries

- `interop-manager` owns shared command contracts, enums, payloads, catalog metadata and channel runtime.
- `access-manager` owns access decisions, policies and admin editing rules.
- `state-management` owns host store lifetime, persistence and cleanup patterns.
- `widget-manager` owns `showcase-console` and other widget remotes.
