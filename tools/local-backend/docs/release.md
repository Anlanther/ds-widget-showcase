# Release Directory

The `release/` directory owns widget release descriptors, environment pointers, catalogue snapshots, disabled widgets and release audit records for the local backend.

## Purpose

- Seed and reset release records, pointers, catalogue snapshots, disabled widget entries and audit entries from `configuration/releases`, `configuration/environments` and `configuration/host`.
- Normalize stored release records, pointers, catalogue snapshots and audit entries.
- Serve release descriptor reads and registration, pointer reads, promotion and rollback, availability controls, audit reads and access-filtered catalogue snapshots.
- Keep release query and authoring route handlers separate from pure normalization rules.

## Modules

- [release-seed-state.mjs](../release/release-seed-state.mjs) creates and resets seeded release, pointer, catalogue, disabled widget and audit state.
- [release-record-normalizers.mjs](../release/release-record-normalizers.mjs) normalizes stored release descriptors, pointers, disabled widget entries and audit entries.
- [release-catalogue-normalizer.mjs](../release/release-catalogue-normalizer.mjs) normalizes stored catalogue snapshots.
- [release-state-normalization.mjs](../release/release-state-normalization.mjs) orchestrates normalization of the full release state.
- [release-routes.mjs](../release/release-routes.mjs) is the declarative route table for `/api/releases`, `/api/environments/:environment/pointers`, `/api/environments/:environment/disabled-widgets` and `/api/catalogues/:environment`.
- [release-query-handlers.mjs](../release/release-query-handlers.mjs) and [release-authoring-handlers.mjs](../release/release-authoring-handlers.mjs) own the named query and authoring route handlers.
- [release-route-helpers.mjs](../release/release-route-helpers.mjs) provides route context, payload reading, result checks and disabled-widget helpers.
- [release-test-helpers.mjs](../release/release-test-helpers.mjs) provides shared route fixtures for release tests.

## Tests

- [releases.test.mjs](../releases.test.mjs) covers seeded release state and reset behavior.
- [release-record-normalizers.test.mjs](../release/release-record-normalizers.test.mjs) and [release-catalogue-normalizer.test.mjs](../release/release-catalogue-normalizer.test.mjs) cover stored record and snapshot normalization.
- [release-routes.test.mjs](../release/release-routes.test.mjs), [release-query-handlers.test.mjs](../release/release-query-handlers.test.mjs), [release-registration-handlers.test.mjs](../release/release-registration-handlers.test.mjs), [release-pointer-handlers.test.mjs](../release/release-pointer-handlers.test.mjs) and [release-availability-handlers.test.mjs](../release/release-availability-handlers.test.mjs) cover routes and handlers.

## Boundaries

- [releases.mjs](../releases.mjs) is the facade over seeding and stored-state normalization.
- Release state is persisted through [state/state-store.mjs](../state/state-store.mjs) and normalized with the rest of the backend state.
- Release modules read catalog and composition data to build environment catalogue snapshots.
