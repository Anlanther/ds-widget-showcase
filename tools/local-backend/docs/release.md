# Release Directory

The `release/` directory owns widget release descriptors, environment pointers, catalogue snapshots, disabled widgets and release audit records for the local backend.

## Purpose

- Seed and reset release records, pointers, catalogue snapshots, disabled widget entries and audit entries from `configuration/releases`, `configuration/environments` and `configuration/host`.
- Normalize stored release records, pointers, catalogue snapshots and audit entries.
- Serve release descriptor reads and registration, pointer reads, promotion and rollback, availability controls, audit reads and access-filtered catalogue snapshots.
- Keep release query and authoring route handlers separate from pure normalization rules.

## Modules

- [seed-state.mjs](../release/seed-state.mjs) creates and resets seeded release, pointer, catalogue, disabled widget and audit state.
- [normalizers.mjs](../release/normalizers.mjs) normalizes stored release descriptors, pointers, disabled widget entries, audit entries and catalogue snapshots.
- [state-normalization.mjs](../release/state-normalization.mjs) orchestrates normalization of the full release state.
- [routes.mjs](../release/routes.mjs) is the declarative route table for `/api/releases`, `/api/environments/:environment/pointers`, `/api/environments/:environment/disabled-widgets` and `/api/catalogues/:environment`.
- [query-handlers.mjs](../release/query-handlers.mjs) and [authoring-handlers.mjs](../release/authoring-handlers.mjs) own the named query and authoring route handlers.
- [route-helpers.mjs](../release/route-helpers.mjs) provides route context, payload reading, result checks and disabled-widget helpers.
- [test-helpers.mjs](../release/test-helpers.mjs) provides shared route fixtures for release tests.

## Tests

- [releases.test.mjs](../release/releases.test.mjs) covers seeded release state and reset behavior.
- [record-normalizers.test.mjs](../release/record-normalizers.test.mjs) and [catalogue-normalizer.test.mjs](../release/catalogue-normalizer.test.mjs) cover stored record and snapshot normalization.
- [routes.test.mjs](../release/routes.test.mjs), [query-handlers.test.mjs](../release/query-handlers.test.mjs), [registration-handlers.test.mjs](../release/registration-handlers.test.mjs), [pointer-handlers.test.mjs](../release/pointer-handlers.test.mjs) and [availability-handlers.test.mjs](../release/availability-handlers.test.mjs) cover routes and handlers.

## Boundaries

- Release state is persisted through [state/store.mjs](../state/store.mjs) and normalized with the rest of the backend state.
- Release modules read catalog data to build environment catalogue snapshots.
