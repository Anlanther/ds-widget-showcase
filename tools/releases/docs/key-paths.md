# Releases Key Paths

This document lists the key files, modules, tests, configuration fixtures, and docs for widget release validation, state transitions, and publishing.
Release schemas, commands, compatibility rules, and activation behavior live in [releases.md](./releases.md).

## releases

`releases` is the widget release validation and publication tooling in `tools/releases`.
It validates the host runtime profile, immutable release descriptors, environment pointer fixtures, host-contract ranges, required shared-runtime singleton versions, catalogue snapshots and immutable asset digests; it also provides the `publish-release.mjs` CLI that copies built widget assets into the versioned registry layout.
`npx nx run releases:check` validates fixtures, `npx nx run releases:test` runs the release state tests, and `node tools/releases/publish-release.mjs --descriptor <path>` publishes immutable assets.
See [widget-release-model.md](../../../configuration/docs/widget-release-model.md) and [releases.md](./releases.md).

Key paths:

- `tools/releases/release-validation.mjs` - public facade for release descriptor, widget entry, test evidence and pointer fixture validation.
- `tools/releases/validation/release-constants.mjs`, `validation/release-descriptor-rules.mjs`, `validation/widget-release-rules.mjs`, `validation/widget-compatibility-rules.mjs`, `validation/widget-inventory-rules.mjs` and `validation/pointer-fixture-rules.mjs` - focused validation rules for descriptor fields, widget entries, host compatibility, inventory alignment and pointer fixtures.
- `tools/releases/release-validation.test.mjs` plus `tools/releases/validation/release-descriptor-rules.test.mjs`, `widget-release-rules.test.mjs`, `pointer-fixture-rules.test.mjs`, `widget-compatibility-rules.test.mjs` and `widget-inventory-rules.test.mjs` - validation facade, fixture validation and pure rule tests.
- `tools/releases/records/host-profile.mjs` and `tools/releases/records/semver.mjs` - host runtime profile loading and semver range compatibility, with range matching covered by `semver.test.mjs`.
- `tools/releases/records/catalogue.mjs` and `catalogue.test.mjs` - deployed catalogue snapshot building, capability grouping, session access filtering and their tests.
- `tools/releases/records/release-fixtures.mjs` and `release-fixtures.test.mjs` - release descriptor and pointer fixture readers, configuration loading and validation with collected errors, seed pointer environment shaping and fixture loading tests.
- `tools/releases/release-state.mjs` - public facade for descriptor registration, promotion, rollback, availability and audit state transitions.
- `tools/releases/state/release-state-access.mjs`, `state/release-action-pipeline.mjs`, `state/promote-release.mjs`, `state/rollback-release.mjs`, `state/disable-widget.mjs` and `state/register-release.mjs` - release record access, shared authorization, pointer, catalogue and commit pipeline, and focused action use cases.
- `tools/releases/state/release-state-access.test.mjs`, `register-release.test.mjs`, `promote-release.test.mjs`, `rollback-release.test.mjs`, `disable-widget.test.mjs` and `release-action-pipeline.test.mjs` - state access, registration, promotion, rollback, availability and shared pipeline tests.
- `tools/releases/state/release-test-helpers.mjs` - shared package-local fixture context, session and descriptor lookup helpers for the release tests.
- `tools/releases/publishing/registry-assets.mjs`, `publish-release.mjs`, `publishing/publish-release-options.mjs`, `publishing/publish-descriptor.mjs`, `publishing/publish-release-use-case.mjs` and `publishing/publish-release-cli.mjs` - immutable asset digesting and publication; `publish-release.mjs` is the guarded CLI entrypoint over options parsed through `tools/shared/cli/cli-args.mjs`, descriptor preparation, the publish use case and the text adapter.
- `tools/releases/publishing/publish-release.test.mjs`, `publish-release-options.test.mjs`, `publish-descriptor.test.mjs`, `publish-release-use-case.test.mjs` and `registry-assets.test.mjs` - publish CLI, option parsing, descriptor, descriptor writing and directory digest tests.
- `tools/releases/check-releases.mjs` - fixture and optional published asset verification entry point.
- `tools/releases/project.json` - `check`, `publish`, and `test` targets.
- `tools/releases/docs/releases.md` - record schemas, commands, compatibility rules and activation behavior.
- `configuration/host/runtime-profile.json`, `configuration/releases/` and `configuration/environments/` - host profile and release fixture records.
