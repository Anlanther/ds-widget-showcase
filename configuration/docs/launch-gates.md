# Launch Gates and Pilot Measurements

Showcase expands by workflow and records the evidence needed before adding more production projects.
Domain placement rules, onboarding steps and pending onboarding live in [domain-onboarding.md](./domain-onboarding.md).
The reviewed records are `configuration/launch-gates.json` and `configuration/measurements/pilot.json`, and `npx nx run projects:check` validates both beside the project registry, ownership tags, app seeds and CODEOWNERS.
Production identity, hosting, storage, credentials and named release approvers remain explicit launch decisions, so the approved production project list stays empty until those choices are made; see [ADR 0008](../../docs/adr/0008-project-ownership-widget-lifecycle-and-launch-gates.md).

## Launch gates

`configuration/launch-gates.json` declares the required gates, one evidence record per pilot gate and the production onboarding approval list.

- `productionOnboarding.requiredGates` lists the gate IDs that must have passed evidence before any project can be approved for production.
- `gates` declares each gate's `id`, description, evidence suite and command, and every suite path must exist.
- `pilotEvidence` records passed or failed evidence with a registered app, project, release and suite reference for the pilot.
- `productionOnboarding.approvedProjects` is the explicit allowlist for projects that declare `production` in `supportedEnvironments`.
- A project record that declares `production` must also declare explicit production `releaseApprovers`; `projects:check` rejects a production project that is missing from `approvedProjects` or whose required gates do not have passed evidence.

Required pilot gates:

| Gate                        | Evidence suite                            | Command                | Status |
| --------------------------- | ----------------------------------------- | ---------------------- | ------ |
| `hosted-cross-domain-smoke` | `tests/release/release-catalogue.spec.ts` | `npm run test:release` | Passed |
| `project-scoped-rollback`   | `tests/release/release-catalogue.spec.ts` | `npm run test:release` | Passed |

The pilot evidence records the hosted `core-dashboard` smoke test and the `showcase-examples` rollback from `showcase-examples-1.2.0` to `showcase-examples-1.1.0` while the core dashboard workflow remains active.
Add a project to `productionOnboarding.approvedProjects` only after its own production approvers and environment support are reviewed and both required pilot gates have passed evidence.

## Pilot measurements

`configuration/measurements/pilot.json` records one reviewed baseline from local runs, with a source suite and command for every metric.
`projects:check` checks every timing and request metric against its recorded budget and existing evidence files.
The specs print `[pilot-measurement]` lines when they capture the timing and request observations, so a reviewer can rerun the commands and refresh the record deliberately.

| Metric                     | Recorded value                                                                    | Budget or target                                        | Evidence                                                             |
| -------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------- |
| Release lead time          | 4969 ms                                                                           | 30000 ms                                                | `tests/release/release-catalogue.spec.ts` via `npm run test:release` |
| Catalogue startup requests | 1 catalogue request, 7 used remote entry requests, 0 unused remote entry requests | At most 1 catalogue request and 0 unused remote entries | `tests/release/release-catalogue.spec.ts` via `npm run test:release` |
| Rollback time              | 5666 ms                                                                           | 30000 ms                                                | `tests/release/release-catalogue.spec.ts` via `npm run test:release` |

Timing budgets are review thresholds for the recorded local pilot, not hard runtime assertions in CI, so slow machines do not create false release failures.
The deterministic catalogue startup metric asserts that opening a workspace requests only the widget remotes it renders.

## Host loading and failure isolation

The deployed host loads catalogue metadata without executing remotes, registers only approved non-disabled remote entries, and loads a widget component only when that placement renders.
A failed widget remote renders the retryable `widget-loading-error` placeholder in that placement while sibling widgets and unrelated workspaces continue rendering; the `RemoteWidget` template checks the resource error state before reading its value so a failed resource cannot throw during change detection.
`tests/release/release-resilience.spec.ts` proves that only the widget remotes used by activated workspaces are requested, a failed `chart-demo` remote leaves sibling widgets and other workspaces usable, and retry recovers the remote after the failure clears.

## Review responsibilities

The generated `.github/CODEOWNERS` assigns each reviewed `configuration/apps/<slug>/` folder to the app owner project's maintainers while keeping core fallback ownership for `/configuration/apps/` and the default workspace entry.
Core owns the host, shared contracts, dependency rules, generators, validation tooling, `configuration/launch-gates.json` and `configuration/measurements/pilot.json`; routine domain widget changes, releases and app edits stay with the owning project teams.
Project release approvers stay scoped to their own project and environment.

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
- [ADR 0008](../../docs/adr/0008-project-ownership-widget-lifecycle-and-launch-gates.md)
