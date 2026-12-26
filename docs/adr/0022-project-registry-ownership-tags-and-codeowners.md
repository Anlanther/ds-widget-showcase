# ADR 0022: Project Registry, Ownership Tags and CODEOWNERS

## Status

Accepted

## Date

2026-12-25

## Scope

- `workspace`
- `widgets`
- `configuration`
- `tooling`
- `agent-guidance`

## Context

All eight existing widget remotes sat flat under `apps/widgets` without a project or domain record.
Nx projects only carried `scope:widgets` and `type:widget-remote`, so ownership, reviewers, release rights and support contacts lived only in team knowledge.
The platform architecture needs domains and projects as durable records while keeping widgets composable across domains.
Domain must not become a permission rule or a placement restriction.
The existing repository has no `configuration/projects` registry and no `.github/CODEOWNERS` file.
Existing widget remotes must keep their Nx project names, widget type IDs, federation containers and placement IDs through ownership and path changes.
The pilot must work locally with fixture team IDs before production approvers or live infrastructure exist.

## Decision

### Project registry

- Store one versioned JSON record per delivering project in `configuration/projects/<project-id>.json`.
- Each record declares `schemaVersion`, `projectId`, `domainId`, maintainers, reviewers, supported environments, per-environment release approvers, named integration suites and a support runbook.
- Keep the domain taxonomy in `tools/projects/domains.mjs` as a provisional, workflow-based list and document it in `configuration/docs/domain-ownership.md`.
- Register `showcase-examples` under `core`, `issuer-research` under `investment-research`, and `portfolio-exposure` under `portfolio-management`.
- Use fixture team IDs such as `team-core`, `team-investment-research` and `team-portfolio-management` locally; real deployments require explicit environment approver mappings.
- Never treat production approval as implicit: every supported environment requires an explicit approver list, and production must be named to be approved.

### Ownership tags and validated inventory

- Assign every widget remote exactly one canonical `project:<id>` and one `domain:<id>` Nx tag alongside `scope:widgets` and `type:widget-remote`.
- Tag domain-owned service libraries with the same pair; tags classify ownership, not consumers.
- Validate tag pairs against the registry, reject missing or duplicate ownership tags, reject unknown domains, enforce unique project, widget type and container IDs, and require every widget remote to belong to a registered project.
- Read widget metadata and federation configuration without executing remotes, using `tools/projects/widget-inventory.mjs`.
- Validate that widget metadata `publishes` and `subscribes` entries reference known interop message wire values.

### CODEOWNERS and review

- Generate `.github/CODEOWNERS` from the registry and tagged project paths with `npx nx run projects:sync-codeowners`, and validate the committed file with `npx nx run projects:check`.
- Keep a core default entry plus explicit configuration, widget and tagged library entries.
- Keep approval granularity separate from CODEOWNERS listing; use required checks when multiple teams must approve.
- Require the owning project's review for domain-only changes and core review plus affected owners for host, contract, boundary or deployment policy changes.

### Local fixtures and pilot scope

- Seed two reviewed app definitions from `configuration/apps/research-workspace/app.json` and `configuration/apps/portfolio-desk/app.json` so the pilot composition stays under the proposed `configuration/` layout.
- Keep the Phase 1 generator and flat `apps/widgets/<widget>` paths; move paths and make the generator require `--project` in Phase 2.
- Keep the existing eight remotes under `showcase-examples` while they remain examples.

## Consequences

### Positive

- Ownership, review, support and release rights have one reviewed source instead of scattered team knowledge.
- Widgets can be referenced across domains without rewriting tags or violating boundaries.
- Registry validation catches duplicate widget types, containers and mismatched ownership before CI builds.
- Ownership can transfer without compromising stable widget and placement identity.

### Negative

- Adding a widget now requires updating its project tags and registry record, and regenerating CODEOWNERS.
- The registry check must parse widget metadata and federation configs, so malformed metadata fails earlier.
- Fixture team IDs do not reflect real review teams until launch-time mappings are chosen.

### Neutral

- The provisional domain list includes optional enterprise-support domains that are not yet onboarded.
- The generator keeps editing the host manifest until Phase 2 replaces that flow.

## Rejected alternatives

- **Use Nx tags alone without a registry** - rejected because tags cannot carry maintainers, approvers, environments, suites or support contacts.
- **Encode ownership in folder names** - rejected because moving a widget or transferring ownership would imply renaming and break stable IDs.
- **Make domain a permission or placement boundary** - rejected because researchers must compose widgets across domains and access belongs to backend rules.
- **One CODEOWNERS entry per domain only** - rejected because review rights follow projects and should survive team or domain changes.
- **Implicit production approval** - rejected because production release rights must be explicit launch decisions.

## References

- [Domain, project and ownership model](../../configuration/docs/domain-ownership.md)
- [Domain and project onboarding](../../configuration/docs/domain-onboarding.md)
- [Platform architecture](../platform-architecture.md)
- [Repository structure and team boundaries](../repository-structure.md)
- [Workspace configuration](../workspace.md)
- [Local backend](../../tools/local-backend/docs/local-backend.md)
- [Interop message catalog](../../libs/interop/docs/message-catalog.md)
- [ADR 0011](./0011-authentication-access-and-roles.md)
- [ADR 0019](./0019-admin-managed-app-and-workspace-catalog.md)
