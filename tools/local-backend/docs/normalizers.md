# Normalizers Directory

The `normalizers/` directory owns payload validation and normalization for per-user state and user-scoped settings in the local backend.

## Purpose

- Validate and normalize preference, workspace widget, widget state, collapsed widget, app channel and user app favourite payloads.
- Share small guard helpers across the normalizer modules.
- Keep per-user payload rules separate from the `/api/me/*` route handlers that apply them.

## Modules

- [normalizer-primitives.mjs](../normalizers/normalizer-primitives.mjs) provides shared record, non-empty string and finite number guards.
- [normalizers-preferences.mjs](../normalizers/normalizers-preferences.mjs) normalizes user preferences.
- [normalizers-workspace.mjs](../normalizers/normalizers-workspace.mjs) normalizes workspace widgets and workspace metadata maps.
- [normalizers-widget-state.mjs](../normalizers/normalizers-widget-state.mjs) normalizes opaque widget state snapshots, key length limits and payload byte limits.
- [normalizers-widget-collapse.mjs](../normalizers/normalizers-widget-collapse.mjs) normalizes collapsed widget entries.
- [normalizers-user.mjs](../normalizers/normalizers-user.mjs) normalizes app channels and user app favourites.

## Tests

- [workspace-widgets.test.mjs](../normalizers/workspace-widgets.test.mjs) covers workspace widget and metadata normalization.
- [widget-collapse.test.mjs](../normalizers/widget-collapse.test.mjs) covers collapsed widget normalization.

## Boundaries

- [normalizers.mjs](../normalizers.mjs) is the facade over these modules.
- [auth/user-routes.mjs](../auth/user-routes.mjs) applies these normalizers to `/api/me/*` writes.
- [state/state-normalization.mjs](../state/state-normalization.mjs) normalizes persisted user state that contains these shapes.
