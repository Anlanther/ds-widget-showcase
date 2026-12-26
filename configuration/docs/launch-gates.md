# Launch Gates and Pilot Measurements

Showcase expands by workflow and records the evidence needed before adding more production projects.
Domain placement rules, onboarding steps and pending onboarding live in [domain-onboarding.md](./domain-onboarding.md).
The reviewed records are `configuration/launch-gates.json` and `configuration/measurements/pilot.json`, and `npx nx run projects:check` validates both beside the project registry, ownership tags, app seeds, composition fixtures and CODEOWNERS.
Production identity, hosting, storage, credentials and named release approvers remain explicit launch decisions, so the approved production project list stays empty until those choices are made; see [ADR 0031](../../docs/adr/0031-workflow-expansion-launch-gates-and-pilot-measurements.md).

## Launch gates

`configuration/launch-gates.json` declares the required gates, one evidence record per pilot gate and the production onboarding approval list.

- `productionOnboarding.requiredGates` lists the gate IDs that must have passed evidence before any project can be approved for production.
- `gates` declares each gate's `id`, description, evidence suite and command, and every suite path must exist.
- `pilotEvidence` records passed or failed evidence with a registered composition, project, release and suite reference for the pilot.
- `productionOnboarding.approvedProjects` is the explicit allowlist for projects that declare `production` in `supportedEnvironments`.
- A project record that declares `production` must also declare explicit production `releaseApprovers`; `projects:check` rejects a production project that is missing from `approvedProjects` or whose required gates do not have passed evidence.

Required pilot gates:

| Gate                        | Evidence suite                            | Command                | Status |
| --------------------------- | ----------------------------------------- | ---------------------- | ------ |
| `hosted-cross-domain-smoke` | `tests/release/release-catalogue.spec.ts` | `npm run test:release` | Passed |
| `project-scoped-rollback`   | `tests/release/release-catalogue.spec.ts` | `npm run test:release` | Passed |

The pilot evidence records the hosted `research-workspace` smoke test across `issuer-research` and `portfolio-exposure`, and the `issuer-research` rollback from `issuer-research-1.3.0` to `issuer-research-1.2.0` while `portfolio-exposure-1.1.0` stays active.
Add a project to `productionOnboarding.approvedProjects` only after its own production approvers and environment support are reviewed and both required pilot gates have passed evidence.

## Pilot measurements

`configuration/measurements/pilot.json` records one reviewed baseline from local runs, with a source suite and command for every metric.
`projects:check` recomputes the deterministic cross-domain counts from `configuration/apps/*/composition.json`, the widget inventory and the project registry, rejects stale values, and checks that every timing and request metric stays within its recorded budget and references existing evidence files.
The specs print `[pilot-measurement]` lines when they capture the timing and request observations, so a reviewer can rerun the commands and refresh the record deliberately.

| Metric                      | Recorded value                                                                                                                                        | Budget or target                                        | Evidence                                                                                                                         |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Cross-domain reuse          | 12 workflows, 11 cross-domain workflows, 50 cross-domain placements, 6 widget types reused across workflows, 1 shared package with multiple consumers | Recomputed from fixtures on every `projects:check`      | `configuration/apps/*/composition.json`, widget inventory, project registry                                                      |
| Time to compose a workspace | 1234 ms                                                                                                                                               | 30000 ms                                                | `tests/compositions/composition-authoring.spec.ts` via `npm run test:visual -- tests/compositions/composition-authoring.spec.ts` |
| Release lead time           | 4969 ms                                                                                                                                               | 30000 ms                                                | `tests/release/release-catalogue.spec.ts` via `npm run test:release`                                                             |
| Catalogue startup requests  | 1 catalogue request, 3 used remote entry requests, 0 unused remote entry requests                                                                     | At most 1 catalogue request and 0 unused remote entries | `tests/release/release-catalogue.spec.ts` via `npm run test:release`                                                             |
| Rollback time               | 5666 ms                                                                                                                                               | 30000 ms                                                | `tests/release/release-catalogue.spec.ts` via `npm run test:release`                                                             |

Timing budgets are review thresholds for the recorded local pilot, not hard runtime assertions in CI, so slow machines do not create false release failures.
The deterministic catalogue startup metric asserts that opening a workspace requests only the widget remotes it renders.

## Workflow-only project onboarding

Workflow owners are registered as workflow-only projects with reviewed app and composition fixtures that reuse existing widget remotes across domains.
The broader registration status and placement rules live in [domain-onboarding.md](./domain-onboarding.md).
They carry maintainer and reviewer teams, preview and development environments, explicit fixture release approvers and the shared integration suite `tests/compositions/workflow-expansion.spec.ts`.

| Project ID              | Domain                 | Seeded workflow       | Notes                                                               |
| ----------------------- | ---------------------- | --------------------- | ------------------------------------------------------------------- |
| `operational-risk`      | `risk-management`      | `operational-risk`    | Oversight and incidents workspaces across research and core widgets |
| `regulatory-filings`    | `regulatory-reporting` | `regulatory-filings`  | Filing review with portfolio exposure, chart and grid               |
| `finance-ledger`        | `finance-accounting`   | `finance-ledger`      | Finance close review with filters, exposure, chart and grid         |
| `treasury-ops`          | `treasury-capital`     | `treasury-ops`        | Liquidity oversight with research, ratings, exposure and chart      |
| `people-rewards`        | `people-rewards`       | `people-rewards`      | Compensation review with filters, exposure, chart and grid          |
| `data-catalog`          | `data-governance`      | `data-catalog`        | Catalogue and lineage workspaces with research and core widgets     |
| `analytics-workbench`   | `analytics-reporting`  | `analytics-workbench` | Research and dashboard workspaces for cross-domain analytics        |
| `research-task-routing` | `workflow-automation`  | `case-management`     | Cross-domain case and SLA orchestration                             |

Optional enterprise-support domains (`records-document-management`, `internal-audit-assurance`, `facilities-workplace` and `technology-service-management`) remain out of scope until internal operations are confirmed in scope; register them through the same project, app, composition and launch-gate checks when needed.
Workflow-only projects add no widget remotes or release descriptors, so existing widget project releases stay independent of workflow onboarding.

## Host loading and failure isolation

The deployed host loads catalogue metadata without executing remotes, registers only approved non-disabled remote entries, and loads a widget component only when that placement renders.
A failed widget remote renders the retryable `widget-loading-error` placeholder in that placement while sibling widgets and unrelated workspaces continue rendering; the `RemoteWidget` template checks the resource error state before reading its value so a failed resource cannot throw during change detection.
`tests/release/release-resilience.spec.ts` proves that only the widget remotes used by the active workspace are requested, a failed `credit-ratings` remote leaves sibling widgets and the `Operational Risk` incidents workspace usable, and retry recovers the remote after the failure clears.

## Review responsibilities

The generated `.github/CODEOWNERS` assigns each reviewed `configuration/apps/<workflow-id>/` folder to the composition owner project's maintainers while keeping core fallback ownership for `/configuration/apps/` and the default workspace entry.
Core owns the host, shared contracts, dependency rules, generators, validation tooling, `configuration/launch-gates.json` and `configuration/measurements/pilot.json`; routine domain widget changes, releases and composition edits stay with the owning project teams.
Workflow maintainer teams can author and publish their own compositions without gaining widget release rights, and project release approvers stay scoped to their own project and environment.

## Validation

```sh
npx nx run projects:check
npm run test:release
npx nx run local-backend:test
npx nx run projects:test
npm run test:tools
npm run docs:check
```

## Related documents

- [Repository structure and team boundaries](../../docs/repository-structure.md)
- [Platform architecture](../../docs/platform-architecture.md)
- [Domain, project and ownership model](./domain-ownership.md)
- [Domain and project onboarding](./domain-onboarding.md)
- [Widget release model](./widget-release-model.md)
- [Deployment](../../docs/deployment.md)
- [Testing conventions](../../docs/testing.md)
- [Local backend](../../tools/local-backend/docs/local-backend.md)
- [Project validation tooling](../../tools/projects/docs/validation.md)
- [ADR 0031](../../docs/adr/0031-workflow-expansion-launch-gates-and-pilot-measurements.md)
