# Release Records and Validation

`tools/releases` validates immutable widget release descriptors, per-project environment pointers, host compatibility and deployed catalogue snapshots for the local mock backend and widget gateway.
It reads widget metadata and project ownership records without executing widget remotes.

## Commands

```sh
npx nx run releases:check
npx nx run releases:test
node tools/releases/publish-release.mjs --descriptor configuration/releases/issuer-research/issuer-research-1.2.0.json
node tools/releases/check-releases.mjs --verify-assets
npm run test:release
```

`releases:check` validates the host profile, release descriptors and pointer fixtures.
`releases:check --verify-assets` also compares each published directory under `dist/widgets-registry` with the digest recorded in its descriptor.
`releases:test` runs the descriptor, catalogue, compatibility, promotion, rollback and access-filtering tests.
`publish-release.mjs` copies built widget assets from `dist/apps/widgets/<widget>/browser` to the immutable versioned layout and verifies digests.

## Fixture layout

| Path                                                     | Record                                                                                                                                                                                                                 |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `configuration/host/runtime-profile.json`                | Host contract version, installed shared-runtime singleton versions and approved remote origins; its `hostContractVersion` must match `WIDGET_HOST_CONTRACT_VERSION` in `libs/shared-state/src/lib/widget-metadata.ts`. |
| `configuration/releases/<project>/<release>.json`        | Immutable release descriptor with `schemaVersion`, `projectId`, `releaseId`, `buildCommit`, passed `testEvidence` and widget release entries.                                                                          |
| `configuration/environments/<environment>/pointers.json` | Per-environment active release pointers with `projectId`, `releaseId`, `revision`, `previousReleaseId`, `updatedAt`, `updatedBy` and optional `reason`.                                                                |

A widget release entry extends the widget metadata fields with `widgetType`, `container`, `projectId`, `version`, an immutable `remoteEntry` URL under `/releases/widgets/<project>/<widget>/<version>/remoteEntry.js`, and a `sha256:<hex>` `digest`.
It also records `hostContractRange`, `requiredSingletons`, `stateSchemaVersion`, `frame` with boolean `hideHeader` and `transparentBackground` values, `publishes` and `subscribes`.
Validation rejects duplicate widget types or containers, unapproved remote origins, mismatched ownership, missing or failed integration-suite evidence, invalid remote-entry paths, incompatible host-contract ranges and unsatisfied singleton ranges.

`configuration/projects/<project-id>.json` must mark the combined research workflow suite with `integration: true` in `e2eSuites`.
Every descriptor for that project must include matching passed `testEvidence` before it can be activated.
Names, paths, containers and versions remain stable through moves; a new build creates a new release descriptor and version path instead of overwriting an existing one.

## Immutable assets

Built assets are copied to `dist/widgets-registry/widgets/<project>/<widget>/<version>/` by `publish-release.mjs`.
Existing destination directories with different content fail, and the local widget gateway serves the paths under `http://localhost:4300/releases/...` with immutable cache headers.
The default registry root can be overridden with `--registry-root` or `WIDGET_REGISTRY_ROOT`.
`publish-release.mjs --project <id> --version <semver> --evidence "<suite>|<command>" --write-descriptor` builds a descriptor from the current widget metadata, project integration suites and compiled assets; pass `--write-descriptor` only for a new immutable release.

## Local backend activation

The local mock backend seeds the descriptors and pointers from these fixtures into the separate `releases`, `releasePointers`, `catalogues`, `disabledWidgets` and `releaseAudit` state records.
`POST /api/dev/reset` restores all fixtures deterministically.

- `POST /api/releases` registers an immutable descriptor for a project maintainer or reviewer team and rejects duplicates with `409`.
- `PUT /api/environments/:environment/pointers/:projectId` promotes a release with an expected revision and `releaseApprovers[environment]` team membership, rejects stale revisions with `409`, non-approvers with `403` and incompatible releases with `400`, and advances only that project's pointer and the environment catalogue revision.
- `POST /api/environments/:environment/pointers/:projectId/rollback` restores the recorded `previousReleaseId` only when the expected revision and optional `failedReleaseId` still match, so a concurrent promotion is not rolled back.
- `PUT /api/environments/:environment/disabled-widgets/:widgetType` lets a core maintainer team toggle availability with a reason and expected catalogue revision; it records `disable` and `restore` entries in `/api/releases/audit`.
- `GET /api/catalogues/:environment` serves one catalogue revision with access-filtered entries; entries carry `domainId`, `widgetGroupId` and `widgetGroupName` from the widget inventory for host navigation, and viewers do not receive entries hidden by workspace access rules.
- `GET /api/releases`, `GET /api/releases/:projectId/:releaseId` and `GET /api/releases/audit` provide read-only release records and audit history.

## Compatibility rules

`hostContractRange` must be satisfied by the host's `hostContractVersion`.
Each `requiredSingletons` range must be satisfied by the matching installed version in `configuration/host/runtime-profile.json`, and every required package must be provided by the profile.
The catalogue rejects duplicate widget types or containers across active project releases and rejects any entry whose host contract or shared-runtime requirements do not match the host profile.
`loaded-first` Module Federation sharing remains a local preview convenience and is not compatibility proof.

## Module layout

Internal modules are grouped into `validation/` for pure rules, `records/` for fixture and compatibility loaders and models, `state/` for state access and transitions and `publishing/` for publication orchestration; `check-releases.mjs`, `publish-release.mjs`, `release-validation.mjs` and `release-state.mjs` stay at the package root as entrypoints and public facades.

- `release-validation.mjs` is the public facade re-exporting the descriptor, widget entry, test evidence, compatibility and pointer fixture validators.
- `validation/release-constants.mjs` holds the shared pattern and status constants.
- `validation/release-descriptor-rules.mjs` validates release descriptors, test evidence, compatibility and descriptor lookup.
- `validation/widget-release-rules.mjs` validates widget entry fields, remote entry URLs and the entry validation sequence.
- `validation/widget-compatibility-rules.mjs` validates host-contract ranges, required singleton ranges and publishes or subscribes capabilities.
- `validation/widget-inventory-rules.mjs` validates entry alignment with the project registry, widget inventory metadata and interop message catalog.
- `validation/pointer-fixture-rules.mjs` validates environment pointer fixtures and pointer coverage, covered by `validation/pointer-fixture-rules.test.mjs`.
- `records/release-fixtures.mjs` reads release descriptor and pointer fixture directories, loads the workspace inventory, project registry and host profile, validates descriptors and pointer fixtures with collected errors, and shapes seed pointer environments, covered by `records/release-fixtures.test.mjs`.
- `records/host-profile.mjs` and `records/semver.mjs` load the host runtime profile and evaluate semver range compatibility, with range matching covered by `records/semver.test.mjs`.
- `records/catalogue.mjs` builds deployed catalogue snapshots and applies session access filtering, using `records/catalogue-metadata.mjs` to copy normalized widget metadata into catalogue entries, covered by `records/catalogue.test.mjs`.
- `release-validation.test.mjs`, `validation/release-descriptor-rules.test.mjs`, `validation/widget-release-rules.test.mjs`, `validation/widget-compatibility-rules.test.mjs` and `validation/widget-inventory-rules.test.mjs` cover the validation facade and the pure rules.
- `release-state.mjs` is the public facade re-exporting state accessors, descriptor registration, promotion, rollback and availability use cases.
- `state/release-state-access.mjs` owns release state record creation, descriptor and pointer lookups, disabled widget entries, catalogue snapshots, audit entries and snapshot refresh.
- `state/release-action-pipeline.mjs` holds shared session authorization, pointer candidate construction and commit, catalogue revision rebuilds and descriptor activation checks.
- `state/promote-release.mjs`, `state/rollback-release.mjs`, `state/disable-widget.mjs` and `state/register-release.mjs` are focused state transition use cases over the shared pipeline.
- `state/release-state-access.test.mjs`, `state/register-release.test.mjs`, `state/promote-release.test.mjs`, `state/rollback-release.test.mjs`, `state/disable-widget.test.mjs` and `state/release-action-pipeline.test.mjs` cover state access, registration, promotion, rollback, availability and shared pure pipeline helpers.
- `state/release-test-helpers.mjs` provides the shared package-local fixture context, session and descriptor lookup helpers for the release tests.
- `publish-release.mjs` is the `import.meta.main`-guarded CLI entrypoint over `publishing/publish-release-options.mjs` (declarative options parsed through `tools/shared/cli/cli-args.mjs`), `publishing/publish-descriptor.mjs` (evidence parsing, descriptor building from builds and descriptor loading), `publishing/publish-release-use-case.mjs` (descriptor writing, publish and verify orchestration) and `publishing/publish-release-cli.mjs` (text output and exit code).
- `publishing/publish-release.test.mjs`, `publishing/publish-release-options.test.mjs`, `publishing/publish-descriptor.test.mjs` and `publishing/publish-release-use-case.test.mjs` cover CLI behavior, option parsing, descriptor preparation and descriptor writing.
- `publishing/registry-assets.mjs` resolves registry and build roots, computes immutable directory digests, verifies published assets and copies validated built assets into the versioned registry layout, with directory digest behavior covered by `publishing/registry-assets.test.mjs`.
- `check-releases.mjs` loads release configuration, verifies published assets with `--verify-assets` and reports release descriptor and pointer consistency.
