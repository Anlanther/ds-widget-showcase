# ADR 0026: Data-Only Deployed Widget Catalogue and Per-Project Release Pointers

## Status

Accepted

## Date

2026-12-25

## Scope

- `backend`
- `showcase`
- `configuration`
- `releases`
- `widgets`
- `tooling`

## Context

Local preview discovers widgets from `module-federation.manifest.json` and executes each remote's `./Metadata` expose with `loadRemote`.
That is convenient for development but cannot serve as a deployed catalogue: it executes every remote before a widget is rendered, has no immutable versions, and cannot express which release each project currently serves.
Phase 2 made widget ownership and paths movable, but promoting a widget still required editing shared development files and rebuilding or redeploying the host.
The platform architecture requires immutable release descriptors, independent per-project non-production pointers, a core-managed catalogue snapshot and an audited disable control with an unavailable placeholder.
Production hosting, storage, identity and named release approvers remain explicit launch decisions, so the local implementation proves the model with synthetic fixtures.

## Decision

### Release records and immutable assets

- Add a reviewed host profile at `configuration/host/runtime-profile.json` and versioned release descriptors at `configuration/releases/<project-id>/<release-id>.json`.
- Each descriptor pins `schemaVersion`, `projectId`, `releaseId`, `buildCommit`, passed `testEvidence` and widget release entries carrying stable widget identity, version, immutable `remoteEntry` URL, digest, display metadata, `hostContractRange`, `requiredSingletons`, `stateSchemaVersion`, `publishes` and `subscribes`.
- Require every project's registered `integrationSuites` to appear in passed test evidence, so the combined research workflow smoke test is a promotion prerequisite.
- Publish built widget assets to the immutable layout `dist/widgets-registry/widgets/<project>/<widget>/<version>/` with `tools/releases/publish-release.mjs`, verify digests and reject overwriting an existing path with different content.
- Serve published paths from the local widget gateway under `/releases/...` with immutable caching; keep `module-federation.manifest.json` as a generated local preview convenience only.
- Keep witness fixtures for `preview` and `development` pointers under `configuration/environments/<environment>/pointers.json`.

### Mock backend and promotion controls

- Store release descriptors, environment pointers, catalogue snapshots, disabled widgets and release audit entries as separate top-level mock backend state records, seeded from the `configuration/` fixtures and restored by `POST /api/dev/reset`.
- Register new descriptors through a validated `POST /api/releases` boundary that requires project maintainer or reviewer team membership and rejects duplicates.
- Promote a project release through `PUT /api/environments/:environment/pointers/:projectId` with `expectedRevision` and release approver team membership from the project registry; reject stale revisions with `409`, non-approvers with `403` and invalid or incompatible releases with `400`.
- Update only the selected `(environment, projectId)` pointer and bump only that environment's catalogue revision; other projects' pointers remain unchanged.
- Roll back through `POST /api/environments/:environment/pointers/:projectId/rollback`, restoring the recorded `previousReleaseId` only when the expected revision and optional `failedReleaseId` still match.
- Disable and restore a widget through `PUT /api/environments/:environment/disabled-widgets/:widgetType` with a reason and expected catalogue revision, restricted to core maintainer teams and recorded in the release audit.

### Deployed catalogue and unavailable placeholders

- Serve `GET /api/catalogues/:environment` as one revisioned, access-filtered snapshot assembled from active project release descriptors without importing or executing remote code.
- Keep catalogue filtering aligned with backend access rules so viewers do not receive widgets hidden from them in the catalog.
- Extend runtime configuration with optional `catalogueUrl` and `allowedRemoteOrigins`; when `catalogueUrl` is set, the host skips the development manifest, fetches the catalogue, validates metadata with `isWidgetMetadata()`, registers only entry `remoteEntry` URLs from approved origins and pins that revision until reload.
- Render a `widget-unavailable` placeholder with the recorded reason when an active catalogue entry is disabled, keeping its placement and persisted state intact.
- Keep production promotion and hosting adapters as launch decisions; the local release proof does not create production endpoints or approvers.

## Consequences

### Positive

- A project can promote or roll back its widgets without a host rebuild or another project's release.
- Catalogue cards resolve to the same immutable build recorded in the active per-project descriptor.
- The host does not execute every remote to discover metadata in deployed catalogue mode.
- Failed rollouts can restore only the affected project pointer, while disable and restore actions leave an audit trail.

### Negative

- Adding a release requires building widget assets, writing a descriptor with real digests and publishing immutable paths.
- Local fixtures must be regenerated when widget metadata or compiled assets change, and the gateway must have a registry directory to serve.
- The host has two discovery modes, manifest preview and data-only catalogue, selected by runtime configuration.
- Production identity, storage, release approvers and transactional backend storage remain unfinished launch work.

### Neutral

- The local backend now owns more top-level release state alongside sessions, catalog, compositions and per-user state.
- Catalogue revision pinning is page-session scoped; reloading the shell refreshes the pinned revision.

## Rejected alternatives

- **Keep the static manifest as the deployed catalogue** - rejected because it executes every remote to read metadata and cannot represent immutable project releases.
- **Serve one global mutable release pointer** - rejected because independent project promotion and project-scoped rollback require one pointer per `(environment, projectId)`.
- **Overwrite versioned asset paths during promotion** - rejected because active sessions and rollback need previous bundles to remain immutable.
- **Allow arbitrary remote origins in the host** - rejected because host policy must restrict remote origins to approved storage.
- **Filter the catalogue by ownership domain or project** - rejected because domain is not a permission rule and catalogue search must remain cross-domain.
- **Model disable as a pointer change** - rejected because core needs an audited availability control that preserves placement and state without releasing a project.
- **Publish production artifacts and approvers in this phase** - rejected because production identity, hosting, storage and named approvers are explicit launch decisions.

## References

- [Platform architecture](../platform-architecture.md)
- [Repository structure and team boundaries](../repository-structure.md)
- [Widget release model](../../configuration/docs/widget-release-model.md)
- [Deployment](../deployment.md)
- [Local backend](../../tools/local-backend/docs/local-backend.md)
- [Release validation tooling](../../tools/releases/docs/releases.md)
- [Module Federation host](../../apps/showcase/docs/module-federation.md)
- [ADR 0022](./0022-project-registry-ownership-tags-and-codeowners.md)
- [ADR 0024](./0024-shared-composition-definitions-and-revisioned-authoring.md)
- [ADR 0025](./0025-domain-nested-widget-layout-and-stable-identity.md)
- [ADR 0027](./0027-release-compatibility-policy.md)
