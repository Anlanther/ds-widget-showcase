# ADR 0038: Manual Widget Deployment Workflow and Mock Environment

## Status

Accepted

Supersedes the future widget deployment notes in [ADR 0012](./0012-manual-deployments-and-tags.md) for the workflow name, per-project widget selection, mock environment and future adapter boundary; the Showcase and Storybook workflow family, shared reusable workflow and deployment tag decisions remain in effect.

## Date

2026-12-27

## Scope

- `widget`
- `deployment`
- `github-actions`
- `releases`
- `tooling`
- `configuration`

## Context

Showcase and Storybook have manual deployment workflows, but widget remotes follow the per-project release model in [ADR 0026](./0026-deployed-widget-catalogue-and-per-project-release-pointers.md).
That model makes each owning project one build and release unit with immutable descriptors, compatibility checks from [ADR 0027](./0027-release-compatibility-policy.md), per-project environment pointers and capability-grouped widget paths from [ADR 0032](./0032-capability-grouped-widget-layout.md).
There is no manual GitHub Actions workflow that selects widgets and prepares a per-project deployment plan.

Widget deployment selection needs to work by domain, project, app, widget group or widget while keeping additive union behavior that matches `tools/local-widget-host/widget-selection.mjs`.
App selection may span multiple owning projects and domains, and workflow-only apps declare an `ownerProjectId` that is not a widget owner.
Unknown selection tokens must fail before any build, and every selected project must carry its registered integration suites so a future real environment can enforce release evidence.

Production hosting, preview and development destinations, credentials, storage and named release approvers are not configured yet.
Production onboarding also requires explicit approval and passed launch gates from [ADR 0031](./0031-workflow-expansion-launch-gates-and-pilot-measurements.md).
The initial deployment workflow therefore needs a mock environment that exercises validation, per-project building and packaging without touching reviewed records or external hosts.

## Decision

### Per-project deployment unit and selection semantics

- Group selected widgets by owning `projectId` so each project is one deployment and build unit with a proposed release ID of `<projectId>-<version>` and its registered integration suites recorded in the plan.
- Accept `domain`, `project`, `app`, `widget_group` and `widget` selectors; an empty or `all` selector is unconstrained, populated selectors are unioned and deduplicated by widget type, and results sort deterministically by project ID then widget type.
- Match `domain` against `widget.domainId`, `project` against `widget.projectId`, and `widget_group` against `widget.widgetGroupDirectory`.
- Match `widget` against widget type, federation container, Nx project name and widget name.
- Resolve `app` tokens from `configuration/apps/<workflow-id>` folder IDs, app slugs and `builtin:` app IDs, expanding every workspace in `composition.json` into unique widget types and checking consistency with the `app.json` workspaces.
- Keep app selection cross-domain and cross-project, and never treat a workflow-only `ownerProjectId` as a deployment target.
- Fail before any build when a selector contains an unknown token or matches no widgets, listing the available values and widget identifiers.
- Implement dedicated deploy selection logic under `tools/deploy/` that matches the local widget host semantics without importing local widget host code.

### Self-contained workflow and job separation

- Add `.github/workflows/manual-deploy-widgets.yml` named `Manual - Deploy Widgets` with only `workflow_dispatch`, `contents: read` permissions and an environment-scoped concurrency group with `cancel-in-progress: false`.
- Expose an `environment` choice input with `mock`, `preview`, `development` and `production`, defaulting to `mock`, and document that only `mock` is implemented today.
- Pass all inputs to scripts through environment variables rather than direct shell interpolation, and accept `domain`, `project`, `app`, `widget_group`, `widget`, `version` and `reason` inputs.
- Keep a `resolve` job and a per-project `deploy` matrix job cleanly separated so a reusable workflow can be extracted later; do not create a reusable workflow yet.
- Run `npx nx run projects:check` and `npx nx run releases:check` as fail-closed gates in the `resolve` job, write `deployment-plan.json`, set matrix and selection outputs, upload the plan artifact and append a readable plan summary to `GITHUB_STEP_SUMMARY`.
- Run one matrix entry per resolved project with `fail-fast: false`; build the selected widget Nx projects with `NX_TUI=false NX_DAEMON=false` without excluding the task dependency graph, verify outputs at `dist/apps/widgets/<widget>/browser`, invoke the deployment script per project, upload `widgets-deploy-<environment>-<projectId>` and append project/widget details, digests and mock destinations to `GITHUB_STEP_SUMMARY`.
- In the mock phase run only validation, building and mock packaging; do not run Playwright or widget integration suites, and record each project's required integration suites in the plan for future real-environment evidence enforcement.

### Mock environment and deferred adapters

- Define environment profiles and validation in `tools/deploy/widget-environments.mjs` and a deployment entry point with the mock publisher in `tools/deploy/deploy-widgets.mjs`.
- Use a non-routable mock origin such as `https://widgets.mock.invalid`, optionally overridden by the `WIDGETS_MOCK_ORIGIN` repository variable, and plan asset paths that include the environment, project ID, widget type and version.
- Stage built assets under `dist/widgets-deploy/mock/<projectId>/` and write a mock deployment manifest containing environment, project, widgets, versions, digests, build commit, run metadata, planned mock remote URLs and reason.
- Produce a proposed release descriptor in the artifact without writing it into `configuration/releases`; mock runs record required integration suites but do not claim passed test evidence.
- Use existing project inventory, project registry, app seed, launch gate, release digest, descriptor validation, host profile and `DateService` helpers instead of reimplementing configuration parsing or timestamps.
- Make no network calls, create no Git tags, write no reviewed configuration records and do not mutate `configuration/releases`, `configuration/environments` or widget pointers in mock mode.
- Allow `mock` for any selected widget project; enforce `supportedEnvironments` for non-mock environments, and for `production` also check `productionOnboarding.approvedProjects`, production release approvers and passed required launch gates from `configuration/launch-gates.json` and project records before reporting that the production adapter is not configured.
- Fail `preview`, `development` and `production` fast with a clear environment-adapter-not-configured error before any build, surfacing production launch-gate and approval requirements when present.
- Add deployment tooling tests under `tools/deploy/*.test.mjs` and include them in `npm run test:tools`.

## Alternatives considered

- **Reuse the shared Showcase and Storybook deployment workflow as a thin widget wrapper** - rejected because widget deployment is per owning project with release IDs and integration suite evidence, not one site artifact with a GitHub Pages or production target; the workflow stays self-contained until a reusable boundary is extracted deliberately.
- **Deploy all selected widgets as one bundle or global pointer** - rejected because [ADR 0026](./0026-deployed-widget-catalogue-and-per-project-release-pointers.md) makes each owning project an independent build, release and pointer unit.
- **Implement real preview, development and production adapters now** - rejected because hosting, credentials, storage, approvers and production onboarding decisions are not made; failing fast with explicit adapter errors keeps the mock path safe and testable.
- **Run Playwright and widget integration suites in the mock workflow** - rejected because the mock phase only validates, builds and mock-packages; recording required suites in the plan lets future real adapters enforce evidence without slowing the mock scaffold.
- **Import local-widget-host selection code into deployment tooling** - rejected because local serving and deployment are separate tools; dedicated selection logic mirrors the semantics without cross-tool coupling.
- **Ignore unknown selector tokens or treat them as unconstrained** - rejected because a typo would silently deploy the wrong widgets; fail-closed resolution lists the available values before any build.
- **Write release descriptors, environment pointers or Git tags in mock mode** - rejected because mock output is an artifact, not a reviewed configuration change; reviewed records stay immutable until a real adapter enforces evidence and approvals.
- **Target the workflow-only owning project of an app** - rejected because `ownerProjectId` identifies composition authority, while deployment applies to the projects that own the app's widget types.

## Consequences

### Positive

- Operators can select widgets by domain, project, app, widget group or widget and preview a per-project deployment plan before building.
- Selection errors, project and release record failures stop the workflow before any widget build starts.
- Mock deployments validate build outputs, compute real digests and produce per-project manifests and proposed descriptors that future adapters can consume.
- Production launch-gate and approval requirements are surfaced before the unimplemented adapter error.
- The separated `resolve` and `deploy` jobs and per-project matrix leave a clear path to extracting a reusable workflow and real environment adapters.

### Negative

- Preview, development and production deployments cannot publish assets until real adapters are implemented in `tools/deploy/widget-environments.mjs` and `tools/deploy/deploy-widgets.mjs`.
- Mock workflows do not prove integration suite behavior and produce proposed descriptors without passed test evidence.
- Adding a new environment requires updating environment profiles, validation and workflow documentation.
- Mock artifacts under `dist/widgets-deploy/mock` use a non-routable origin and are only consumable as local deployment evidence.

### Neutral

- No project registry, ownership tag, CODEOWNERS or widget inventory records change for this workflow.
- Mock deployments do not create deployment tags or alter the reserved `deploy/<environment>/widgets/<project-id>/<yyyy.MM.dd>-<n>` stream.
- The local widget host selection syntax remains unchanged; deployment selection intentionally mirrors its union behavior in its own module.

## References

- [Deployment](../deployment.md)
- [Widget release playbook](../widget-release-playbook.md)
- [Widget release model](../../configuration/docs/widget-release-model.md)
- [Launch gates](../../configuration/docs/launch-gates.md)
- [manual-deploy-widgets.yml](../../.github/workflows/manual-deploy-widgets.yml)
- [widget-selection.mjs](../../tools/deploy/widget-selection.mjs)
- [resolve-widget-deployment.mjs](../../tools/deploy/resolve-widget-deployment.mjs)
- [widget-environments.mjs](../../tools/deploy/widget-environments.mjs)
- [deploy-widgets.mjs](../../tools/deploy/deploy-widgets.mjs)
- [ADR 0012: Manual Deployments and Deployment Tags](./0012-manual-deployments-and-tags.md)
- [ADR 0026: Data-Only Deployed Widget Catalogue and Per-Project Release Pointers](./0026-deployed-widget-catalogue-and-per-project-release-pointers.md)
- [ADR 0027: Release Compatibility Policy](./0027-release-compatibility-policy.md)
- [ADR 0031: Workflow Expansion Launch Gates and Pilot Measurements](./0031-workflow-expansion-launch-gates-and-pilot-measurements.md)
- [ADR 0032: Capability-Grouped Widget Layout](./0032-capability-grouped-widget-layout.md)
