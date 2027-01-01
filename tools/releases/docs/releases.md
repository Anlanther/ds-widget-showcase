# Release Records and Validation

`tools/releases` validates immutable widget release descriptors, per-project environment pointers, host compatibility and deployed catalogue snapshots for the local mock backend and widget gateway.
It reads widget metadata and project ownership records without executing widget remotes.

## Commands

```sh
npx nx run releases:check
npx nx run releases:test
node tools/releases/publish-release.mjs --descriptor configuration/releases/showcase-examples/showcase-examples-1.2.0.json
node tools/releases/check-releases.mjs --verify-assets
npm run test:release
```

`releases:check` validates the host profile, release descriptors and pointer fixtures.
`releases:check --verify-assets` also compares each published directory under `dist/widgets-registry` with the digest recorded in its descriptor.
`releases:test` runs the validation, catalogue, registration, pointer transition and availability tests.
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

The local mock backend seeds descriptors and pointers from these fixtures into the separate `releases`, `releasePointers`, `catalogues`, `disabledWidgets` and `releaseAudit` state records.
`POST /api/dev/reset` restores all fixtures deterministically, and the release endpoints are documented in [local-backend.md](../../local-backend/docs/local-backend.md).
Session catalogue reads apply the persisted access policies before returning entries, and every registration, promotion, rollback, disable and restore appends an audit entry.

## Compatibility rules

`hostContractRange` must be satisfied by the host's `hostContractVersion`.
Each `requiredSingletons` range must be satisfied by the matching installed version in `configuration/host/runtime-profile.json`, and every required package must be provided by the profile.
The catalogue rejects duplicate widget types or containers across active project releases and rejects any entry whose host contract or shared-runtime requirements do not match the host profile.
Semver validation and range satisfaction use the `semver` package.
`loaded-first` Module Federation sharing remains a local preview convenience and is not compatibility proof.

## Module layout

`check-releases.mjs` and `publish-release.mjs` are CLI entrypoints, and `release-validation.mjs` and `release-state.mjs` are stable public facades.
Internal modules live under `validation/` for pure rules, `records/` for fixture, catalogue and host-profile loaders, `state/` for state access and transitions, and `publishing/` for descriptor preparation and immutable asset publication.
See [key-paths.md](./key-paths.md) for the file-by-file map.
