# ADR 0017: Conformance Rubric and Showcase Host Manager

## Status

Accepted

## Date

2027-01-01

## Scope

- `agent-skills`
- `documentation`
- `ownership`
- `showcase`
- `quality`

## Context

Showcase conventions are spread across owner skills, instruction files, ADRs and authoritative docs.
Developers finishing an app, workspace, widget, shared package, service or tooling change have no single end-of-development review that verifies placement, documentation, Storybook, tests, reuse and ownership boundaries.
Non-core project teams also lack a documented route for requesting changes to core-owned host, contract or platform code without editing those paths directly.
The Showcase host owns the shell, global chrome, runtime configuration, catalogue loading, host commands and host-wide features, but no core-side skill owns host feature changes end to end.
`app-creator` GAP analysis and `access-manager` already refer to a future `showcase-host-manager` for host shell and global chrome work.

## Decision

### Conformance rubric

- Add the `showcase-rubric` skill as the single end-of-development conformance review for app, workspace, widget, shared library, service, tooling and docs changes.
- Keep the rubric report-only by default; fixes remain delegated to the owning skills.
- Use 12 scored dimensions: core boundary and ownership, placement and architecture, app and workspace composition, widget contract and state, interop and host commands, access and security, design system and mobile, documentation, Storybook, tests and validation evidence, reuse and bespoke logic, and cleanup and hygiene.
- Keep authoritative rules in their existing docs, instructions, ADRs and owner skills, and make rubric rules cite those authorities instead of restating them as a second source of truth.
- Score each applicable dimension out of 10 with visible arithmetic, caps for blockers, failing or skipped required checks and core boundary violations, and exclude N/A dimensions from the overall average.
- Report qualitative findings and quantitative scores, counts and readiness, and flag core escalation separately from the score.

### Core and owner requests

- Non-core teams do not edit core-owned paths; they raise core requests through `showcase-rubric` and keep local work inside paths their project or team owns.
- Requests must be reasonable, scalable and unique, with scale evidence and evidence of the existing showcase features checked.
- Route core-owned host implementation to `showcase-host-manager`, shared contracts and policy changes to their owner skills, other shared packages to their maintainers, and domain or team-specific needs to local code.
- Keep core request drafting in `showcase-rubric` for this decision rather than creating a separate request skill until a request workflow outside audits is needed.

### Showcase host manager

- Add the `showcase-host-manager` skill as the core-team implementation owner for approved changes in `apps/showcase`.
- It owns host shell, global chrome, routing and tabs, runtime configuration, catalogue and remote loading integration, host command handlers, notifications, widget dialog host and host-wide features.
- It delegates widget remotes and workbench presentation to `widget-manager`, interop contracts to `interop-manager`, access behavior to `access-manager`, state patterns and persistence to `state-management`, app composition to `app-creator`, design system primitives to `ds-manager`, styling rules to `styling-manager`, and docs, READMEs and ADRs to their owning skills.
- It starts from an approved core request or GAP and does not implement unrequested host behavior.

### Wiring

- Add both skills to the `AGENTS.md` topic table and add the end-of-work rubric rule and non-core core-request rule.
- Document the core request boundary in `docs/team-boundaries.md`, `configuration/docs/domain-ownership.md` and `docs/platform-architecture.md`.
- Add rubric handoffs to the primary artifact-owning skills and onboarding checklists, and replace the `showcase-host-manager` "when created" reference in `app-creator` gap analysis.
- Record GAP IDs in core requests so app GAPs and core requests remain traceable.

## Alternatives considered

- **Copy every owner rule into one large rubric document** - rejected because the duplicate rules would drift from the authoritative docs, instructions, ADRs and owner skills.
- **Add a separate conformance check to each owner skill instead** - rejected because there would be no consistent cross-cutting score, duplication review or end-of-development report.
- **Create a separate `core-request` skill now** - rejected because request drafting is a direct output of the rubric and no second consumer exists yet; split it later if requests must be raised outside audits or tracking is added.
- **Allow non-core teams to edit showcase behind normal review** - rejected because core owns the host, shared contracts and platform checks, and direct edits create inconsistent host behavior and unclear ownership.
- **Keep host work distributed across existing specialist skills without a host manager** - rejected because no skill owns host shell and host-wide features end to end, and the existing GAP table already expects `showcase-host-manager`.
- **Make the rubric auto-fix findings** - rejected because fixes belong to the owning skills and must respect ownership boundaries and user confirmation.

## Consequences

- `AGENTS.md`, ownership docs, onboarding checklists and primary owner skills route to `showcase-rubric` and `showcase-host-manager`.
- Non-core developers get a documented way to report missing core capabilities without editing core-owned paths, and core receives structured requests with uniqueness and scale evidence.
- `showcase-rubric` is advisory; CI does not run or enforce it until a deterministic checker or review gate is added later.
- Core host changes have a single entry skill, while specialist skills keep ownership of contracts, access, state, widgets, apps, styling and docs.
- The rubric must be kept aligned with authority docs when those rules change.

## References

- [team-boundaries.md](../team-boundaries.md)
- [platform-architecture.md](../platform-architecture.md)
- [repository-structure.md](../repository-structure.md)
- [domain-ownership.md](../../configuration/docs/domain-ownership.md)
- [widget-onboarding.md](../../configuration/docs/widget-onboarding.md)
- [domain-onboarding.md](../../configuration/docs/domain-onboarding.md)
- [ADR 0003](./0003-widget-remotes-contract-and-interop.md)
- [ADR 0006](./0006-showcase-shell-workbench-and-mobile.md)
- [ADR 0008](./0008-project-ownership-widget-lifecycle-and-launch-gates.md)
- `.agents/skills/showcase-rubric/SKILL.md`
- `.agents/skills/showcase-host-manager/SKILL.md`
