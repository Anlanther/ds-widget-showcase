# ADR 0031: Workflow Expansion Launch Gates and Pilot Measurements

## Status

Accepted

## Date

2026-12-26

## Scope

- `configuration`
- `workspace`
- `projects`
- `releases`
- `showcase`
- `agent-guidance`

## Context

Phase 5 expands Showcase into Batch 4 and Batch 5 workflows and records the evidence needed before adding more production projects.
The existing model had project, composition, release and publication records but no reviewed record of launch gates, no measured proof of cross-domain reuse or delivery timings, and no rule that production onboarding waits for a hosted cross-domain smoke test and a demonstrated project-scoped rollback.
Routine workflow onboarding also needed app configuration review by the composition owner instead of blanket core review, while core had to keep ownership of platform rules and checks.
The Phase 5 exit check also requires the host to load only used widgets and to isolate one failed remote from unrelated workspaces; during verification the `RemoteWidget` template read `resource.value()` before `resource.error()`, which caused Angular to throw for a failed remote instead of rendering the retryable error state.
Production identity, hosting, storage and named release approvers remain open launch decisions and must not be invented by these records.

## Decision

### Batch 4 and 5 workflow onboarding

- Register workflow-only projects `operational-risk` (`risk-management`), `regulatory-filings` (`regulatory-reporting`), `finance-ledger` (`finance-accounting`), `treasury-ops` (`treasury-capital`), `people-rewards` (`people-rewards`), `data-catalog` (`data-governance`) for Batch 4 and `analytics-workbench` (`analytics-reporting`) for Batch 5 in `configuration/projects`.
- Mature `workflow-automation` through a `case-management` app and composition owned by the existing `research-task-routing` project instead of creating a second project ID for the same owner.
- Seed reviewed app and composition fixtures under `configuration/apps/<workflow-id>` that reuse existing widget remotes, keep stable placement IDs and required versioned message links, and require no new widget remotes or release descriptors.
- Leave the optional Batch 5 enterprise-support domains out of scope until internal operations are confirmed in scope, and register them through the same project, app, composition and launch-gate validation when needed.
- Add fixture maintainer teams for the new owners to the admin and analyst mock personas so workflow authoring and agent routing stay testable locally.

### Launch gates record

- Add `configuration/launch-gates.json` with `productionOnboarding.requiredGates`, declared `gates`, passed or failed `pilotEvidence` and `productionOnboarding.approvedProjects`.
- Record the pilot gates `hosted-cross-domain-smoke` and `project-scoped-rollback` backed by `tests/release/release-catalogue.spec.ts` and `npm run test:release`, including the pilot workflow, projects, releases and unaffected project in the evidence.
- Validate the record in `npx nx run projects:check`: require passed evidence for every required gate, existing evidence suites, registered projects and existing release descriptors.
- Reject any registered project that declares `production` in `supportedEnvironments` unless it is listed in `approvedProjects` with explicit production release approvers; keep `approvedProjects` empty until the open production launch decisions are made.
- Add `tools/projects/launch-gates.mjs` and positive and negative tests for passed evidence, missing gate evidence, unapproved production projects and failed gates blocking approval.

### Pilot measurements record

- Add `configuration/measurements/pilot.json` as a reviewed baseline with `crossDomainReuse`, `timeToComposeWorkspace`, `releaseLeadTime`, `catalogueStartupRequests` and `rollbackTime` metrics, each with a source suite and command.
- Recompute the deterministic cross-domain counts from `configuration/apps/*/composition.json`, the widget inventory and the project registry during `projects:check`, and reject stale recorded counts.
- Validate timing and request metrics for positive budgets, recorded values within budget and existing evidence files, and record observed local values with `[pilot-measurement]` logging in the Playwright specs rather than asserting volatile timing thresholds in CI.
- Keep the catalogue startup measurement deterministic: `tests/release/release-catalogue.spec.ts` asserts one catalogue request and only the widget remotes used by the opened workspace, with zero unused remote entry requests for the recorded pilot.
- Add `tools/projects/pilot-measurements.mjs` and tests for computed metrics, stale counts, missing metrics and over-budget values.

### Ownership and review

- Assign each reviewed `configuration/apps/<workflow-id>/` folder to the composition owner project's maintainers in generated CODEOWNERS while retaining core ownership of `/configuration/apps/` as the fallback and default core entry.
- Keep core ownership of the host, shared contracts, dependency rules, generators, validation tooling, `configuration/launch-gates.json` and `configuration/measurements/pilot.json`; routine domain changes, widget releases and workflow compositions stay with project teams.

### Host loading and failure isolation

- Keep deployed catalogue discovery data-only and register only approved non-disabled remote entries so the host executes a widget remote only when that placement renders.
- Check the `RemoteWidget` resource error state before reading its value so a failed remote renders the retryable `widget-loading-error` placeholder without throwing or blocking sibling widgets and unrelated workspaces.
- Prove only-used-widget loading, failed-remote isolation and retry recovery in `tests/release/release-catalogue.spec.ts`, and add Batch 4 and 5 coverage in `tests/compositions/workflow-expansion.spec.ts`.

## Consequences

### Positive

- Production onboarding has one validated gate record and explicit approval list instead of an informal checklist.
- Cross-domain reuse is measured from reviewed fixtures and cannot silently drift from the compositions.
- Pilot delivery metrics are recorded with commands, budgets and evidence files while timing variance stays out of CI failure paths.
- Workflow owners review their own app and composition configuration, while core keeps platform rules, host safety and shared contracts.
- A failed widget remote no longer throws during host rendering and no longer blocks unrelated widgets or workspaces, and the retry path recovers cleanly.
- Batch 4 and 5 onboarding reuses existing widgets and release streams without coupling new workflows to widget releases.

### Negative

- Adding a workflow now requires updating `configuration/measurements/pilot.json` when deterministic cross-domain counts change.
- Production onboarding requires explicit updates to `productionOnboarding.approvedProjects` and real approver teams in addition to project records.
- Fixture team IDs still stand in for real workflow maintainers and release approvers until launch decisions are made.
- The timing measurements are local observations with generous budgets rather than formal production service-level objectives.

### Neutral

- `configuration/launch-gates.json` and `configuration/measurements/pilot.json` are shared configuration records and stay out of per-user state and release descriptors.
- Batch 5 optional domains remain documented in the taxonomy without project fixtures.
- The host still renders per-user workspace placements; shared composition layouts remain authored and published without automatically replacing every live grid.

## Rejected alternatives

- **Approve production projects through project-record flags alone** - rejected because a central validated gate record with evidence is easier to review and audit, and cannot be bypassed by editing one project record.
- **Keep launch gates as a documentation checklist** - rejected because `projects:check` could not enforce passed evidence or reject unapproved production projects.
- **Register every Batch 4 and 5 domain, including optional ones, with identical fixtures** - rejected because optional enterprise-support domains are only in scope when internal operations are confirmed, and representative workflow fixtures prove the onboarding model without adding unused apps.
- **Create new widget remotes for each workflow owner** - rejected because Phase 5 expands workflows and owners through composition reuse; widget ownership and release streams stay independent.
- **Enforce timing budgets as CI assertions** - rejected because local and hosted timing varies; deterministic request counts and failure isolation stay asserted while timings are recorded observations with review budgets.
- **Assign all reviewed app configuration to core** - rejected because routine composition changes would still require core review and contradict workflow maintainer ownership.
- **Remove the failed widget placement or block the whole workspace on remote load failure** - rejected because placements and persisted state must survive, unrelated widgets and workspaces must keep working, and the user needs a retry path.
- **Fall back to manifest metadata discovery for deployed releases** - rejected because it executes remote code for metadata discovery and violates the data-only catalogue boundary.

## References

- [Platform architecture](../platform-architecture.md)
- [Repository structure and team boundaries](../repository-structure.md)
- [Domain and project onboarding](../../configuration/docs/domain-onboarding.md)
- [Launch gates and pilot measurements](../../configuration/docs/launch-gates.md)
- [Domain, project and ownership model](../../configuration/docs/domain-ownership.md)
- [Widget release model](../../configuration/docs/widget-release-model.md)
- [Testing conventions](../testing.md)
- [Project validation tooling](../../tools/projects/docs/validation.md)
- [ADR 0022](./0022-project-registry-ownership-tags-and-codeowners.md)
- [ADR 0026](./0026-deployed-widget-catalogue-and-per-project-release-pointers.md)
- [ADR 0029](./0029-workflow-maintainer-composition-authoring-and-promotion.md)
