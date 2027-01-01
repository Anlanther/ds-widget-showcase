# Normalizers Directory

The `normalizers/` directory owns payload validation and normalization for per-user state and user-scoped settings in the local backend.

## Purpose

- Validate and normalize preference, workspace widget, widget state, collapsed widget, app channel and user app favourite payloads.
- Reuse shared guard helpers from [tools/shared/validation/validation.mjs](../../../tools/shared/validation/validation.mjs).
- Keep per-user payload rules separate from the `/api/me/*` route handlers that apply them.

## Modules

- [user.mjs](../normalizers/user.mjs) normalizes user preferences, app channels and user app favourites.
- [widgets.mjs](../normalizers/widgets.mjs) normalizes opaque widget state snapshots and collapsed widget entries.
- [workspace-widgets.mjs](../normalizers/workspace-widgets.mjs) normalizes workspace widget maps and placement frame configuration.

## Tests

- [workspace-widgets.test.mjs](../normalizers/workspace-widgets.test.mjs) covers workspace widget normalization.
- [widgets.test.mjs](../normalizers/widgets.test.mjs) covers collapsed widget normalization and catalog removal cleanup.

## Boundaries

- [auth/user/user-routes.mjs](../auth/user/user-routes.mjs) applies these normalizers to `/api/me/*` writes.
- [state/normalization.mjs](../state/normalization.mjs) normalizes persisted user state that contains these shapes.
