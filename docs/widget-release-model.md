# Widget Release Model

This document records the widget release model for Showcase widgets and the project-level release streams.
The repository implements immutable release descriptors, per-project environment pointers, deployed catalogue snapshots, host compatibility gating and an audited disable control for local proof.
Workflow maintainer composition authoring, versioned import and export, access-filtered catalogue search and environment publication records with publish-time interop validation let compositions be promoted without widget release rights.
Validated launch gates with pilot evidence, recorded pilot measurements and workflow-owned app CODEOWNERS govern workflow expansion; see [launch-gates.md](./launch-gates.md).
Live hosting, production storage, credentials and named production approvers remain explicit launch decisions; the repository still publishes only the Showcase and Storybook demos through manual workflows.

## Release streams

| Stream                  | Owner and promotion unit                                                                                                                                 | What remains independent                                                                                               |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Host and shared runtime | Core promotes a host build with its compatible shared runtime profile and validates it against pinned project releases before advancing.                 | A host change does not rebuild every widget; teams release against the existing host.                                  |
| Widget remotes          | Domain projects build each affected remote once, publish immutable versioned assets, and promote a project release descriptor pinning tested versions.   | Separate widget asset paths and per-project environment pointers allow targeted promotion and rollback.                |
| Compositions            | Workflow maintainers author and promote versioned shared composition definitions through the backend API after catalogue, access and interop validation. | Composition changes need no host build or release rights over dependent widgets; per-user state stays out of releases. |
| Domain APIs             | Owning teams release services and data migrations through their own pipeline and keep compatibility with deployed widgets.                               | Rolling back a widget never rolls back shared data.                                                                    |

## Version-one records

Each record is validated through one shared boundary and covered by positive and negative contract tests.

- **Host runtime profile** - implemented in `configuration/host/runtime-profile.json`; declares `schemaVersion`, `hostContractVersion`, installed shared-runtime singleton versions and approved remote origins. Its `hostContractVersion` must match `WIDGET_HOST_CONTRACT_VERSION` in `@shared-state/shared-state`.
- **Project registry record** - implemented in `configuration/projects/<project-id>.json`; declares `schemaVersion`, `projectId`, `domainId`, maintainers, reviewers, supported environments, per-environment approvers, integration suites and support runbook.
- **Widget release entry** - implemented as an entry inside a release descriptor; carries stable `widgetType`, `container`, `projectId`, `version`, immutable `remoteEntry` URL, `sha256` digest, display metadata, `hostContractRange`, `requiredSingletons`, `stateSchemaVersion`, and versioned `publishes` and `subscribes` message names.
- **Project release descriptor** - implemented in `configuration/releases/<project-id>/<release-id>.json`; an immutable snapshot with `schemaVersion`, `projectId`, `releaseId`, `buildCommit`, passed `testEvidence` covering the project's registered integration suites, and all approved widget entries for that project.
- **Environment pointer** - implemented in `configuration/environments/<environment>/pointers.json` and the separate backend `releasePointers` record; one active `releaseId` per `(environment, projectId)` with a revision, recorded `previousReleaseId`, update metadata and optional reason.
- **Catalogue snapshot** - implemented as a backend `catalogues` record per environment; contains a `catalogueRevision` and entries resolved from active project releases, validated for global widget type and container uniqueness and filtered by session access rules when served.
- **Availability and audit controls** - implemented in the backend `disabledWidgets` and `releaseAudit` records; core maintainer teams can disable or restore an active widget with a reason and expected catalogue revision, and every descriptor registration, promotion, rollback, disable and restore appends an audit entry.
- **Workflow definition** - implemented for local proof in `configuration/apps/<workflow-id>/composition.json` and `/api/compositions`; carries `schemaVersion`, stable workflow, app, workspace and placement IDs, `ownerProjectId`, widget type references, layout and required versioned message links with publisher and subscriber verification.
- **Workflow export document** - implemented as `kind: "composition-export"` with `exportVersion: 1`, `workflowId`, optional source revision, `exportedAt` and a portable definition; `GET /api/compositions/:workflowId/export` and `POST /api/compositions/import` round-trip it, and importing unchanged content is idempotent without bumping the definition revision.
- **Composition publication** - implemented in the backend `compositionPublications` record and `GET /api/environments/:environment/compositions`; records the environment, workflow, app, owner project, `definitionRevision`, monotonically increasing `publicationRevision`, validated `catalogueRevision`, publisher, approved teams, timestamp and optional reason.
- **Launch gate record** - implemented in `configuration/launch-gates.json`; declares required gates, evidence suites and commands, passed or failed pilot evidence, and the explicit production onboarding approval list validated by `npx nx run projects:check`.
- **Pilot measurements record** - implemented in `configuration/measurements/pilot.json`; records cross-domain reuse, time to compose a workspace, release lead time, catalogue startup requests and rollback time with sources, commands and budgets validated by `npx nx run projects:check`.

## Compatibility and validation

- Validate publish-time composition references against the candidate environment catalogue snapshot and signed-in session: reject missing or disabled widgets as unavailable, hidden or locked app, workspace or widget references as restricted, and unknown widgets, invalid placements or unsupported required message links as invalid before recording a partial publication.
- Publish a `hostContractRange` and `requiredSingletons` ranges per widget release entry; the host runtime profile supplies the current host contract version and installed singleton versions.
- The release validation requires the host contract version to satisfy `hostContractRange`, every required singleton to be provided by the profile and satisfy its range, metadata to match the data-only widget inventory, and remote entries to use an approved origin and immutable versioned path.
- Do not use `loaded-first` sharing in `tools/module-federation/shared.ts` as proof of compatibility; it is a local preview convenience.
- Reject duplicate widget types or containers, unapproved origins, mismatched ownership, missing or failed integration-suite evidence and incompatible runtime requirements before activation.
- Keep discovery metadata and compiled remote registration tied to the same release descriptor so a valid card cannot resolve to a different build.
- Keep widget state migrations readable across a rollback window or document an explicit recovery procedure; `stateSchemaVersion` is recorded on every release entry.

## Promotion and rollback path

1. Build once and publish immutable assets under `dist/widgets-registry/widgets/<project>/<widget>/<version>/`, recording commit, digest, metadata, compatibility and test evidence. `tools/releases/publish-release.mjs` verifies digests, refuses to overwrite different content and writes new fixture descriptors when requested.
2. Promote the same artefacts through non-production environments (`preview` and `development` in fixtures) with per-environment pointers; keep production credentials and pointers separate as launch decisions.
3. Validate before activation: verify artefacts, require passed evidence for the registered integration suites including the combined research workflow smoke test, check host compatibility, then atomically advance only that project's environment pointer with an expected-revision check.
4. Discover without executing every remote from one core-managed catalogue through `GET /api/catalogues/:environment`; `GET /api/catalogues/:environment/search` exposes the same access-filtered snapshot to composition authors with availability and capability metadata, and the host loads code only for rendered widgets and pins a catalogue revision per shell session until reload.
5. Observe and roll back: restore only that project's previous pointer when the failed release is still current; keep previous bundles available at their immutable paths; provide core with an audited disable and restore control and an unavailable placeholder that preserves placements and state.
6. Promote compositions without widget release rights: workflow maintainers save revision-checked definitions, import or export versioned documents and call `PUT /api/environments/:environment/compositions/:workflowId` with definition and publication revisions; failures return `400` with `details` and leave definitions and publications unchanged.

## Local backend endpoints

- `GET /api/compositions/:workflowId/export` returns the versioned composition export document for a visible definition.
- `POST /api/compositions/import` validates and imports a versioned document with `expectedRevision` and optional `dryRun`; unchanged content returns `imported: false` without bumping the revision.
- `GET /api/environments/:environment/compositions` returns access-filtered published definitions with their publication records.
- `PUT /api/environments/:environment/compositions/:workflowId` validates and publishes a composition with `expectedRevision` and `expectedPublicationRevision`; workflow maintainer teams authorize it, stale revisions return `409`, validation failures return `400` with `details`, and no partial publication is recorded.
- `GET /api/catalogues/:environment/search` searches the access-filtered catalogue snapshot by text, `domainId`, `projectId`, `publishes`, `subscribes` and `available`.
- `GET /api/releases`, `GET /api/releases/:projectId/:releaseId` and `GET /api/releases/audit` expose release records and audit history to authenticated sessions.
- `POST /api/releases` registers an immutable descriptor for a project maintainer or reviewer team and rejects duplicates with `409`.
- `GET /api/environments/:environment/pointers` and `GET /api/environments/:environment/pointers/:projectId` expose active pointers.
- `PUT /api/environments/:environment/pointers/:projectId` promotes a release with `expectedRevision` and release approver team membership; stale revisions return `409`, non-approvers `403` and invalid or incompatible releases `400`.
- `POST /api/environments/:environment/pointers/:projectId/rollback` restores the previous release only when the expected revision and optional `failedReleaseId` still match.
- `GET /api/catalogues/:environment` serves one catalogue revision with session access filtering; disabled entries remain present with `disabled: true` and their reason.
- `PUT /api/environments/:environment/disabled-widgets/:widgetType` requires a core maintainer team, a reason and the expected catalogue revision; `GET /api/environments/:environment/disabled-widgets` lists disabled entries.

## Current local implementation

- `tools/releases` validates the host profile, release descriptors, pointer fixtures, compatibility, catalogue snapshots, promotion, rollback, disable controls and asset digests through `npx nx run releases:check` and `npx nx run releases:test`.
- `configuration/releases` contains fixture descriptors for `showcase-examples`, `issuer-research` and `portfolio-exposure`; `configuration/environments` contains seeded `preview` and `development` pointers. `order-execution` is a preview and development example without a release descriptor yet; see [platform-architecture.md](./platform-architecture.md#current-boundaries-and-open-items).
- `tools/local-backend/composition-state.mjs`, `composition-search.mjs` and `tools/projects/composition-export.mjs` implement composition import, publish validation, publication records and catalogue search, with tests through `npx nx run local-backend:test` and `npx nx run projects:test`.
- `configuration/apps` contains seeded compositions for `research-workspace`, `trading-execution`, the Batch 2 and 3 workflow owners, and the Batch 4 and 5 workflow owners `operational-risk`, `regulatory-filings`, `finance-ledger`, `treasury-ops`, `people-rewards`, `data-catalog`, `analytics-workbench` and `case-management`; the backend seeds their preview and development publications and restores them on reset.
- `tools/local-backend` seeds the release records into separate top-level state and restores them deterministically on `POST /api/dev/reset`.
- `tools/local-widget-host` serves immutable published assets from `dist/widgets-registry` under `/releases/...`; the generated development manifest remains a preview-only mechanism.
- The showcase host supports an optional `catalogueUrl` runtime configuration setting for data-only deployed catalogue discovery with an allowed remote-origin list and an unavailable placeholder for disabled entries.
- `tests/release/release-catalogue.spec.ts` (run with `npm run test:release`) proves versioned asset loading, one-project promotion and rollback, viewer catalogue filtering, audited disable and restore, only-used-widget loading and failed-remote isolation without rebuilding the host.
- `configuration/launch-gates.json` and `configuration/measurements/pilot.json` record pilot readiness and measurements; `projects:check` rejects unapproved production project support and stale or over-budget measurement records.
- Production identity, hosting, storage, credentials and named release approvers remain open launch decisions; production promotion stays a placeholder until those choices are made and no project is approved for production in `configuration/launch-gates.json` yet.

## Related documents

- [Repository structure and team boundaries](./repository-structure.md)
- [Platform architecture](./platform-architecture.md)
- [Domain, project and ownership model](./domain-ownership.md)
- [Domain onboarding batches](./domain-onboarding.md)
- [Launch gates and pilot measurements](./launch-gates.md)
- [Deployment](./deployment.md)
- [Local backend](../tools/local-backend/docs/local-backend.md)
- [Release validation tooling](../tools/releases/docs/releases.md)
- [Module Federation host](../apps/showcase/docs/module-federation.md)
- [Testing](./testing.md)
- [ADR 0022](./adr/0022-project-registry-ownership-tags-and-codeowners.md)
- [ADR 0023](./adr/0023-versioned-interop-contracts-and-capability-metadata.md)
- [ADR 0024](./adr/0024-shared-composition-definitions-and-revisioned-authoring.md)
- [ADR 0026](./adr/0026-deployed-widget-catalogue-and-per-project-release-pointers.md)
- [ADR 0027](./adr/0027-release-compatibility-policy.md)
- [ADR 0029](./adr/0029-workflow-maintainer-composition-authoring-and-promotion.md)
- [ADR 0031](./adr/0031-workflow-expansion-launch-gates-and-pilot-measurements.md)
- [Composition authoring](../apps/showcase/docs/compositions.md)
