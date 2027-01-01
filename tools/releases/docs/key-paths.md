# Releases Key Paths

This document maps the files, modules, tests, fixtures and docs that make up widget release validation, state transitions and publishing.
Commands, schemas, compatibility rules and activation behavior live in [releases.md](./releases.md).

Key paths:

- `tools/releases/check-releases.mjs` - fixture and optional published asset verification entry point.
- `tools/releases/publish-release.mjs` - guarded CLI entry point with option parsing, descriptor publication and text output.
- `tools/releases/release-validation.mjs` - public facade for descriptor, widget entry, test evidence and pointer fixture validation.
- `tools/releases/release-state.mjs` - public facade for descriptor registration, promotion, rollback, availability and audit state transitions.
- `tools/releases/validation/descriptor-rules.mjs` and `descriptor-rules.test.mjs` - descriptor, test evidence and descriptor lookup rules and their tests.
- `tools/releases/validation/widget-entry-rules.mjs` and `widget-entry-rules.test.mjs` - widget entry field, conflict and frame rules plus the merged capability, compatibility and inventory tests.
- `tools/releases/validation/widget-contract-rules.mjs` - host compatibility, capability and inventory alignment rules.
- `tools/releases/validation/pointer-fixture-rules.mjs` and `pointer-fixture-rules.test.mjs` - pointer fixture rules and tests.
- `tools/releases/validation/release-validation.test.mjs` - validation facade shapes and defaults.
- `tools/releases/records/configuration.mjs` and `configuration.test.mjs` - release descriptor and pointer fixture readers, workspace dependency loading, validation with collected errors and seed pointer shaping.
- `tools/releases/records/host-profile.mjs` - host runtime profile loading and validation.
- `tools/releases/records/catalogue.mjs` and `catalogue.test.mjs` - deployed catalogue snapshot building, grouping and compatibility checks.
- `tools/releases/state/release-state-access.mjs` and `release-state-access.test.mjs` - release state records, accessors, audit entries, authorization helpers, pointer and catalogue candidates and shared pointer transitions.
- `tools/releases/state/promote-release.mjs`, `rollback-release.mjs` and `pointer-releases.test.mjs` - promotion and rollback use cases over the shared pointer transition plus helper tests.
- `tools/releases/state/authoring-actions.mjs` and `authoring-actions.test.mjs` - descriptor registration and widget availability use cases and tests.
- `tools/releases/state/release-test-helpers.mjs` - package-local fixture context, session and descriptor helpers for release tests.
- `tools/releases/publishing/descriptor.mjs` and `descriptor.test.mjs` - evidence parsing, descriptor building, loading, writing and tests.
- `tools/releases/publishing/release-assets.mjs` and `release-assets.test.mjs` - immutable directory digests, root resolution, asset publication, published asset verification and tests.
- `tools/releases/publishing/publish-release.test.mjs` - publish CLI and option parsing tests.
- `tools/releases/project.json` - `check`, `publish` and `test` targets.
- `tools/releases/docs/releases.md` - record schemas, commands, compatibility rules and activation behavior.
- `configuration/host/runtime-profile.json`, `configuration/releases/` and `configuration/environments/` - host profile and release fixture records.
