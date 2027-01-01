# ADR 0008: Project Ownership, Widget Lifecycle, and Launch Gates

## Status

Accepted

## Scope

- `configuration`
- `workspace`
- `projects`
- `widgets`
- `releases`
- `showcase`
- `local-backend`

## Context

Domains and projects are durable records for ownership, review, release rights, and support while keeping widgets composable across domains.
Owners need lifecycle intent, replacement and merge disposition, declared reach, and host usage signals.
Production onboarding needs a reviewed gate record and measured pilot evidence without inventing production decisions.

## Decision

### Project registry, ownership, and CODEOWNERS

- Store one versioned record per delivering project in `configuration/projects/<project-id>.json` with `schemaVersion`, `projectId`, `domainId`, maintainers, reviewers, supported environments, per-environment release approvers, e2e suites, optional shared package records, and a support runbook.
- Keep the domain taxonomy in `tools/projects/domains/domain-groups.mjs` and document it in `configuration/docs/domain-ownership.md`; use fixture team IDs locally and require explicit production approver lists where production must be named.
- Assign every widget remote exactly one `project:<id>` and one `domain:<id>` tag beside `scope:widgets` and `type:widget-remote`, tag domain-owned service libraries with the same pair, and reject missing or duplicate tags, unknown domains, and unregistered projects.
- Cover every `libs/widget-kit/<family>` package and shared package record with `projects:check`, including package name matching, duplicate package names or paths, supported consumers, compatibility windows, and consumer validation commands; generate CODEOWNERS for shared package paths from their maintainers.
- Generate `.github/CODEOWNERS` from the registry and tagged paths with `npx nx run projects:sync-codeowners` and validate it with `projects:check`, keeping a core default plus configuration, widget, and tagged library entries.
- Require the owning project's review for domain-only changes and core plus affected owners for host, contract, boundary, or deployment policy changes; keep approval granularity separate from CODEOWNERS listing.
- Keep the eight example remotes under `showcase-examples`, and prove cross-domain reuse with `@widget-kit/instrument` maintained by `issuer-research` with `portfolio-exposure` as a supported consumer.
- Seed reviewed app definitions under `configuration/apps/<slug>/app.json` and keep reviewed app folders owned by their project's maintainers while core keeps `/configuration/apps/` as fallback.

### Widget lifecycle registry and console

- Store one reviewed record per widget in `configuration/widgets/<widget-type>.json` with a stable `widgetType` and `lifecycle` state of `experimental`, `active`, `deprecated`, or `retired`.
- Require `reviewBy` unless retired and require a `replace`, `merge`, or `remove` disposition for deprecated and retired widgets, with a target widget type for replace and merge that is not self, deprecated, or retired.
- Validate complete one-to-one coverage between lifecycle records and the widget inventory with `projects:check`, and keep lifecycle records separate from compiled `WidgetMetadata`, release descriptors, and catalogue disable controls.
- Record host-side `render` and `load-failure` usage through an authenticated `POST /api/widget-usage`, aggregated by environment and widget type with render counts, unique signed-in users, load failures, and last-used time, capturing no widget content or payload data.
- Keep saved placements as declared-use and retention signals rather than active usage.
- Add an admin-only read-only Showcase Lifecycle tab at `/widget-lifecycle` backed by `GET /api/widget-lifecycle?environment=...`, joining lifecycle records, inventory grouping, ownership, release availability, saved placements, and usage, with portfolio filters, retirement blockers derived from active releases, saved placements, and recorded users, and advisory consolidation candidates; see [ADR 0011](./0011-admin-only-shell-tabs-and-role-group-display.md).
- Keep lifecycle transitions, replacement, merge, retirement, and deletion as reviewed configuration and release changes with the documented manual procedure in `configuration/docs/widget-lifecycle.md`; retired widgets remain tombstones and widget types, Nx project names, and containers are never reused.

### Launch gates and pilot measurements

- Add `configuration/launch-gates.json` with `productionOnboarding.requiredGates`, declared `gates`, passed or failed `pilotEvidence`, and `productionOnboarding.approvedProjects`.
- Record the pilot gates `hosted-cross-domain-smoke` and `project-scoped-rollback` backed by `tests/release/release-catalogue.spec.ts` and `npm run test:release`, require passed evidence for every required gate, and validate evidence suites, registered projects, and release descriptors in `projects:check`.
- Reject any project declaring `production` in `supportedEnvironments` unless listed in `approvedProjects` with explicit production approvers, and keep `approvedProjects` empty until production launch decisions are made.
- Add `configuration/measurements/pilot.json` with `releaseLeadTime`, `catalogueStartupRequests`, and `rollbackTime`, each with a source suite and command.
- Validate timing and request metrics against positive budgets and existing evidence files, record local observations with `[pilot-measurement]` logging rather than asserting volatile timings in CI, and assert one catalogue request and only used widget remote entries in the release spec.
- Keep core ownership of host, shared contracts, dependency rules, generators, validation tooling, launch gates, and pilot measurements, while routine domain changes and widget releases stay with project teams.

## Alternatives considered

- **Use Nx tags alone or folder names for ownership** - rejected because tags cannot carry maintainers, approvers, environments, and support data, and moving widgets must not rename identity.
- **Make domain a permission or placement boundary** - rejected because access belongs to backend rules and widgets compose across domains.
- **Use one CODEOWNERS entry per domain or implicit production approval** - rejected because review follows projects and production rights must be explicit.
- **Store lifecycle in `WidgetMetadata`, treat saved placements as usage, or use release disable as deprecation** - rejected because lifecycle is reviewed governance that spans releases and usage must be measured.
- **Add lifecycle mutation tooling or auto-delete from similarity** - rejected because retirement crosses releases, placements, and retention and requires explicit review.
- **Keep launch gates as a documentation checklist or enforce timing budgets in CI** - rejected because gates must be validated and timings vary locally.
- **Assign all reviewed app configuration to core** - rejected because project owners should review routine app changes.

## Consequences

- Ownership, review, support, and release rights have one reviewed source, and widgets compose across domains without violating boundaries.
- The shell exposes the lifecycle review tab only to workspace admins; see [ADR 0011](./0011-admin-only-shell-tabs-and-role-group-display.md).
- Lifecycle intent is reviewable and yields retirement blockers and advisory consolidation candidates, while active usage requires traffic through host telemetry.
- Production onboarding has a validated gate record and measurable pilot evidence.
- Adding a widget or app requires updating registry, manifest, and CODEOWNERS and running `projects:check`.

## References

- [ADR 0011](./0011-admin-only-shell-tabs-and-role-group-display.md)
- [domain-ownership.md](../../configuration/docs/domain-ownership.md)
- [domain-onboarding.md](../../configuration/docs/domain-onboarding.md)
- [widget-lifecycle.md](../../configuration/docs/widget-lifecycle.md)
- [launch-gates.md](../../configuration/docs/launch-gates.md)
- [widget-release-model.md](../../configuration/docs/widget-release-model.md)
- [platform-architecture.md](../platform-architecture.md)
- [validation.md](../../tools/projects/docs/validation.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- [domain-manager skill](../../.agents/skills/domain-manager/SKILL.md)
- `configuration/projects/`
- `configuration/apps/`
- `configuration/widgets/`
- `configuration/launch-gates.json`
- `configuration/measurements/pilot.json`
- `tools/projects/`
- `.github/CODEOWNERS`
