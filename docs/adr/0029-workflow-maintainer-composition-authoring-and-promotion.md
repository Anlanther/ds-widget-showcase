# ADR 0029: Workflow Maintainer Composition Authoring and Promotion

## Status

Accepted

## Date

2026-12-26

## Scope

- `backend`
- `showcase`
- `configuration`
- `state`

## Context

Phase 4 lets workflow owners build and promote multi-domain apps through shared composition records instead of relying only on revisioned local proof endpoints.
The pilot had to move from a placeholder `manageApps` capability to workflow maintainer authority so an authorised maintainer can change and publish a composition without gaining release rights over the widgets it references.
Workflow authors also need access-filtered widget discovery across domains, versioned import and export, idempotent seed imports and validation that fails before a partial publish.
The Phase 4 exit check is an authorised workflow maintainer building and promoting a multi-domain app while unavailable, restricted or incompatible required references fail before a partial publish.
Batch 2 and 3 workflow owners need the same path without new widget remotes.

## Decision

### Workflow maintainer authority

- Derive workflow maintainer authority from the composition owner project's `maintainers` and `reviewers` teams in `configuration/projects/<project-id>.json`.
- Replace the `manageApps` capability requirement on shared composition writes and publication with a strict owner-project workflow maintainer team check.
- Require maintainer access for both the current and target owner projects when a write transfers `ownerProjectId`.
- Keep composition publication rights separate from widget release descriptor registration, environment pointer promotion and rollback, which continue to use the project and environment release teams from ADR 0022 and ADR 0026.
- Expose `workflowMaintainerProjects` on the mock session and `GET /api/projects` so the host can show only maintainable owner projects.

### Versioned import and export

- Export a composition as a versioned envelope with `kind: "composition-export"`, `exportVersion: 1`, `workflowId`, optional source `revision`, `exportedAt` and a portable `definition` without local `revision` and `updatedAt`.
- Expose `GET /api/compositions/:workflowId/export` with the same app and workspace access filtering as composition reads.
- Expose `POST /api/compositions/import` requiring `document`, `expectedRevision` and an optional `dryRun` flag.
- Compare canonical definition content independently of revision metadata so importing unchanged content returns `imported: false`, keeps the current revision and never appends a duplicate record.
- Bump the definition revision only for a new or changed definition and reject stale expected revisions with HTTP `409`.
- Validate fixture composition seeds through the same versioned export contract before seeding them, so the built-in seed path and API import share one document shape.

### Catalogue search

- Expose `GET /api/catalogues/:environment/search` over the active deployed catalogue snapshot for that environment.
- Return access-filtered entries using the existing session access decisions, with `available` flags and recorded disabled reasons.
- Support text search plus `domainId`, `projectId`, `publishes`, `subscribes` and `available` filters, and return `domainId` from the project registry.
- Treat domain and project as optional discovery filters, never as placement or permission restrictions.

### Publish-time validation and publication records

- Expose `PUT /api/environments/:environment/compositions/:workflowId` with `expectedRevision` for the stored definition revision, `expectedPublicationRevision` for the environment publication revision, an optional `reason` and an optional `dryRun` flag.
- Require a workflow maintainer team for the owner project and an environment listed in the owner project's `supportedEnvironments`.
- Validate the entire composition before recording publication against the candidate catalogue snapshot and session access: reject missing or disabled widgets as unavailable, hidden or locked app, workspace and widget references as restricted, and unknown widgets, invalid placements or unsupported required message links as incompatible or invalid.
- Collect all validation errors and return `400` with `error` and `details` without mutating definitions, publications or catalogue state.
- Record successful promotions in a separate `compositionPublications` backend record keyed by environment, with `definitionRevision`, monotonically increasing `publicationRevision`, the validated `catalogueRevision`, publisher, approved teams, timestamp and optional reason.
- Seed and normalize publication records deterministically with composition fixtures and restore them through `POST /api/dev/reset`.
- Expose `GET /api/environments/:environment/compositions` with access-filtered definitions and their publication records.
- Add a `Compositions` showcase tab that searches the catalogue, edits placements and required links, imports and exports versioned documents, saves drafts and publishes to the selected environment, with responsive and mobile coverage.

### Batch 2 and 3 workflow onboarding

- Register workflow-only projects `research-task-routing` in `workflow-automation` (Batch 2) and `client-reporting` in `client-reporting` (Batch 3) with dedicated fixture teams.
- Seed `builtin:research-task-routing` with two workspaces and `builtin:client-reporting` with one workspace, both composing existing widgets across projects without adding widget remotes.
- Add the workflow teams to the mock admin and analyst personas so the exit check can show workflow maintainers promoting a composition they do not own widget releases for.

## Consequences

### Positive

- Workflow maintainers can author and promote cross-domain compositions without widget deployment rights.
- Versioned export and import make reviewed fixtures portable and idempotent.
- Catalogue discovery shows only authorised widgets and exposes availability and capability metadata before authoring.
- Publish validation rejects unavailable, restricted and incompatible references before any partial publication record exists.
- Publication revisions remain separate from composition definitions and per-user state.

### Negative

- Composition writes now depend on project registry teams, so a session without a matching owner team receives `403` even with the workspace-admin role.
- Failed publishes return an additional `details` array that clients should tolerate alongside `error`.
- The host still renders per-user placements from workspace `widgetTypes`; shared composition placement rendering remains a later host change.

### Neutral

- `compositionPublications` is a separate top-level backend state record next to `compositions`, `releases` and `catalogues`.
- Composition publications describe environment activation of workflow definitions, not immutable widget artefacts or per-user layouts.

## Rejected alternatives

- **Keep `manageApps` as the composition authority** - rejected because workspace administration is not the same role as owning a workflow, and it hides the owner project boundary.
- **Require widget release approver teams for composition publication** - rejected because workflow maintainers would need deployment rights over every referenced widget, which contradicts independent project releases.
- **Publish compositions through release descriptors and environment pointers** - rejected because release descriptors pin immutable widget artefacts for one project, while a composition references widgets across projects.
- **Execute widget remotes during catalogue discovery or validation** - rejected because metadata must stay data-only and untrusted remote code must not run for search or validation.
- **Allow partial publication of valid workspaces or links** - rejected because a partially published composition hides broken required references.
- **Restrict catalogue search to the owner project or domain** - rejected because cross-domain discovery is the core workflow requirement.
- **Store publications in composition definitions or per-user state** - rejected because environment activation is shared configuration with its own revision and must stay out of per-user preferences.

## References

- [Local backend](../../tools/local-backend/docs/local-backend.md)
- [Local backend recipes](../../tools/local-backend/docs/recipes.md)
- [Domain, project and ownership model](../../configuration/docs/domain-ownership.md)
- [Widget release model](../../configuration/docs/widget-release-model.md)
- [Composition authoring](../../apps/showcase/docs/compositions.md)
- [ADR 0022](./0022-project-registry-ownership-tags-and-codeowners.md)
- [ADR 0024](./0024-shared-composition-definitions-and-revisioned-authoring.md)
- [ADR 0026](./0026-deployed-widget-catalogue-and-per-project-release-pointers.md)
