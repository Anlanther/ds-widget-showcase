# ADR 0022: Role-Gate Workspace Management and Persist Workspace Metadata

## Status

Accepted

Extends [ADR 0019](./0019-simulate-oauth-and-group-based-access.md) and [ADR 0020](./0020-persist-showcase-state-in-backend.md).

## Date

2026-12-19

## Scope

- `showcase`
- `local-backend`
- Workbench workspace sidebar and widget management
- Authentication and access control
- Persisted user state

## Context

Showcase rendered the floating widget menu over every workspace and exposed add, edit, remove, drag, and resize interactions to every signed-in persona.
Workspaces came from static seed constants, so users could not update a workspace name, icon, description, or badge.
The workspace sidebar also had a fixed grid column width and no collapsed state, and its widget menu stayed visible instead of being opened from the sidebar.

The user requested four related changes:

- Move the widget menu button into its own workspace sidebar section together with an Edit workspace button.
- Let the Edit workspace button update workspace name, icon, and other metadata.
- Map adding widgets and editing workspace metadata to a specific role.
- Make the workspace sidebar adjustable and collapsible, showing the workspace icon when collapsed.

The access rules in [ADR 0019](./0019-simulate-oauth-and-group-based-access.md) require the backend to compute effective decisions and forbid hardcoded group checks in components.
[ADR 0020](./0020-persist-showcase-state-in-backend.md) requires persisted user state to live in the local backend rather than `localStorage`.

## Decision

Add a workspace role and capability layer to the mock OAuth session.
Each persona has one of `workspace-admin`, `workspace-member`, or `workspace-viewer`.
The backend maps roles to a `capabilities` object with `manageWidgets` and `editWorkspaceMetadata`, and only `workspace-admin` grants both.
The session response returns the role and computed capabilities alongside groups and effective access.
`AccessService` derives readonly `role`, `canManageWidgets`, and `canEditWorkspaceMetadata` signals from the session, and components do not inspect role or group names.

Treat workspace widget management as one role-gated capability.
The `Widgets` sidebar button opens the floating widget menu only when `manageWidgets` is granted.
Widget edit, remove, add, drag, and resize controls, along with grid layout saves, follow the same capability, so roles without it receive a read-only workspace grid.
The backend rejects `PUT /api/me/workspace-widgets` without `manageWidgets` with HTTP `403`.
The sidebar renders the `Actions` section at the top only when the signed-in role has at least one workspace management capability; roles without those capabilities do not see the section.

Add a `WorkspaceMetadata` model with `label`, `icon`, `description`, optional `badge`, and optional `badgeVariant`.
The sidebar action section opens `WorkspaceEditorDialog` for the active workspace.
`WorkspaceMetadataStore` is route-scoped, loads persisted overrides through `resource()`, merges them over seeded and app-tab workspaces in `WorkspacePage`, and saves changes through `WorkspaceMetadataPersistence` to `GET` and `PUT /api/me/workspace-metadata`.
The backend stores per-user workspace metadata overrides, validates the payload, and rejects writes without `editWorkspaceMetadata` with HTTP `403`.
Clearing a badge in the editor removes both badge and badge variant instead of leaving the seeded badge behind.

Make the workspace sidebar a feature component under `features/workbench/components/workspace-sidebar` built on design system primitives.
It renders the `Actions` section containing the `Widgets` and `Edit workspace` buttons at the top when the signed-in role has workspace capabilities, followed by the workspace list.
The expanded sidebar is resizable from `200` to `420` pixels with a default of `264` pixels through an accessible separator that supports pointer dragging and keyboard arrow, Home, and End keys.
The collapsed sidebar becomes an icon rail that shows the active workspace icon in the header and each workspace icon in the list, with icon-only action buttons and accessible labels.
Collapsed and width state live in the route-scoped `WorkspaceSidebarStore`, so they survive workspace tab switches while the shell is mounted.

Keep the floating widget menu component for searching and adding widgets, but make its visibility controlled by the sidebar button and allow it to close from its header close button, the sidebar button, or workspace selection.

## Alternatives considered

- **Check group or role names in components** - rejected because [ADR 0019](./0019-simulate-oauth-and-group-based-access.md) requires backend-computed decisions and no hardcoded group checks in the UI.
- **Show disabled sidebar actions with a role hint for restricted roles** - rejected by the user, who wanted the `Actions` section visible only to users with the required group or role.
- **Allow non-admin layout edits while rejecting structural widget changes on the backend** - rejected because the backend does not hold seeded widget instances and cannot reliably distinguish a first layout save from forging added widgets; a read-only grid keeps the role boundary consistent.
- **Extend `DsSidenavContainer` for the workspace sidebar** - rejected because the workspace sidebar needs a persistent resizable icon rail rather than an open and close drawer, while the feature still composes design system primitives and tokens.
- **Store workspace metadata or sidebar layout in `localStorage`** - rejected because [ADR 0020](./0020-persist-showcase-state-in-backend.md) moved persisted showcase state to the local backend.
- **Persist sidebar width and collapse state in backend preferences** - deferred because the user asked for adjustable and collapsible behavior rather than cross-reload persistence; route-scoped state keeps the change focused and can move to backend preferences later if needed.

## Consequences

- Session payloads now include `role` and `capabilities`, and `OAuthApi` validates them before creating `AuthSession`.
- Non-admin personas do not see the `Actions` section and receive a read-only workspace grid, and backend widget or workspace metadata writes return HTTP `403`.
- Workspace names, icons, descriptions, and badges are customizable per user and survive reloads without editing seed constants.
- Workspace metadata changes update the sidebar and workspace dialogs immediately through computed merged workspaces.
- Sidebar collapse and width state survives tab switches but resets on page reload.
- The local backend persists a new `workspaceMetadata` map per user and validates workspace metadata on write.
- The workspace widget menu no longer renders by default; it opens from the sidebar action section and closes from its header, the sidebar button, or workspace selection.
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md), [state-management.md](../../apps/showcase/docs/state-management.md), and [local-backend.md](../../tools/local-backend/docs/local-backend.md) describe the sidebar, role capabilities, and workspace metadata persistence.

## References

- [ADR 0012: Use Gridster2 and WorkbenchStore](./0012-use-gridster2-and-workbench-store.md)
- [ADR 0019: Simulate OAuth and Group-Based Access](./0019-simulate-oauth-and-group-based-access.md)
- [ADR 0020: Persist Showcase State in a Local Backend](./0020-persist-showcase-state-in-backend.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- `tools/local-backend/mock-oauth.mjs`
- `tools/local-backend/server.mjs`
- `apps/showcase/src/app/core/state/access.service.ts`
- `apps/showcase/src/app/features/workbench/components/workspace-sidebar/workspace-sidebar.ts`
- `apps/showcase/src/app/features/workbench/components/workspace-editor-dialog/workspace-editor-dialog.ts`
- `apps/showcase/src/app/features/workbench/state/workspace-metadata/workspace-metadata.store.ts`
- `apps/showcase/src/app/features/workbench/state/workspace-sidebar/workspace-sidebar.store.ts`
