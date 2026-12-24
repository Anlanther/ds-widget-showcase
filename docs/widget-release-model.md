# Widget Release Model

This document records the target release model for Showcase widgets and the project-level release streams.
Implementation status: Phase 1 implements the ownership registry, data-only widget metadata reading for composition validation, and the local research pilot.
Immutable release descriptors, per-project environment pointers, deployed catalogue snapshots and production promotion remain proposed Phase 3 work; this repository currently publishes only the Showcase and Storybook demos through manual workflows.

## Release streams

| Stream                 | Owner and promotion unit                                                                                                                             | What remains independent                                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Host and shared runtime | Core promotes a host build with its compatible shared runtime profile and validates it against pinned project releases before advancing.               | A host change does not rebuild every widget; teams release against the existing host.                             |
| Widget remotes         | Domain projects build each affected remote once, publish immutable versioned assets, and promote a project release descriptor pinning tested versions. | Separate widget asset paths and per-project environment pointers allow targeted promotion and rollback.            |
| Compositions           | Workflow maintainers promote versioned shared composition definitions through the backend API after catalogue and interop validation.                 | Composition changes need no host build or release rights over dependent widgets; per-user state stays out of releases. |
| Domain APIs            | Owning teams release services and data migrations through their own pipeline and keep compatibility with deployed widgets.                            | Rolling back a widget never rolls back shared data.                                                               |

## Proposed version-one records

These records are proposed and are not all implemented yet.
Validate each record through one boundary and add negative contract tests before accepting it from files or HTTP.

- **Project registry record** - implemented in `configuration/projects/<project-id>.json`; declares `schemaVersion`, `projectId`, `domainId`, maintainers, reviewers, supported environments, per-environment approvers, integration suites and support runbook.
- **Widget release entry** - proposed; carries stable `widgetType`, `container`, `projectId`, `version`, immutable remote-entry URL, digest, display metadata, supported host-contract range, required singleton versions, widget state schema version, and versioned `publishes` and `subscribes` message names.
- **Project release descriptor and pointer** - proposed; an immutable descriptor with `schemaVersion`, `projectId`, `releaseId`, build commit, widget entries and test evidence, plus one active `releaseId` and revision pointer per `(environment, projectId)` with an atomic expected-revision update and recorded previous release.
- **Catalogue snapshot** - proposed; a `catalogueRevision` and access-filtered entries resolved from active project releases, globally unique before publication, and served at one revision per shell session until refresh.
- **Workflow definition** - implemented for local proof in `configuration/apps/<workflow-id>/composition.json` and `/api/compositions`; carries `schemaVersion`, stable workflow, app, workspace and placement IDs, `ownerProjectId`, widget type references, layout and required versioned message links with publisher and subscriber verification.

## Compatibility and validation

- Publish a host-contract range and shared-runtime requirements per artefact; mount candidate artefacts against the deployed host and any candidate host release they claim to support.
- Do not use `loaded-first` sharing in `tools/module-federation/shared.ts` as proof of compatibility; it is a local preview convenience.
- Reject duplicates, unapproved origins, mismatched ownership and incompatible runtime requirements before activation.
- Keep discovery metadata and compiled remote registration tied to the same release descriptor so a valid card cannot resolve to a different build.
- Keep widget state migrations readable across a rollback window or document an explicit recovery procedure.

## Promotion and rollback path

1. Build once and publish immutable assets under a versioned path such as `widgets/<project>/<widget>/<version>/`, recording commit, digest, metadata, compatibility and test evidence.
2. Promote the same artefacts through preview, development, integration, acceptance and production environments as those environments are approved; keep production credentials and pointers separate from non-production ones.
3. Validate before activation: verify all artefacts, run host smoke tests against the candidate catalogue and currently released dependencies, then atomically advance only that project's environment pointer with a revision check.
4. Discover without executing every remote from one core-managed catalogue; load code only for rendered widgets and pin a catalogue revision per shell session.
5. Observe and roll back: record load failures with host/remote versions and affected project; restore only that project's previous pointer when the failed release is still current; keep previous bundles available for active sessions and provide an audited disable control and unavailable placeholder that preserves placements and state.

## Current local implementation

- `tools/projects/check-projects.mjs` validates the registry, ownership tags, widget metadata capabilities, composition fixtures and CODEOWNERS.
- `tools/projects/widget-inventory.mjs` reads widget metadata and federation configs without executing remotes for candidate catalogue checks.
- The local backend owns shared compositions with revision checks and deterministic fixture reset.
- Local preview and development use the widget manifest and `./Metadata` remote discovery; deployed production endpoints and environment approvers remain launch decisions.

## Related documents

- [Domain, project and ownership model](./domain-ownership.md)
- [Deployment](./deployment.md)
- [Shared widget components](./shared-widget-components.md)
- [ADR 0022](./adr/0022-project-registry-ownership-tags-and-codeowners.md)
- [ADR 0023](./adr/0023-versioned-interop-contracts-and-capability-metadata.md)
- [ADR 0024](./adr/0024-shared-composition-definitions-and-revisioned-authoring.md)
