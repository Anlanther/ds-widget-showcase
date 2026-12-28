# Widget Deployment

This document covers the manual widget deployment workflow, selection inputs, mock destination and artifacts, safety rules, the widget release stream, and local widget deployment verification.
Showcase and Storybook deployments, environments, publishing behavior, tags, and one-time setup live in [deployment.md](./deployment.md); the workflow reference lives in [workflows.md](./workflows.md).

## Widget deployments

[`manual-deploy-widgets.yml`](../.github/workflows/manual-deploy-widgets.yml) is the `Manual - Deploy Widgets` workflow.
It selects widgets, groups them by owning project, builds each selected widget Nx project and packages a per-project deployment artifact through a mock environment publisher.
It follows the per-project release model in [widget-release-model.md](../configuration/docs/widget-release-model.md) and does not publish real release assets, create Git tags, advance environment pointers or write reviewed configuration records.

### Inputs

| Input          | Default | Meaning                                                                                                                  |
| -------------- | ------- | ------------------------------------------------------------------------------------------------------------------------ |
| `environment`  | `mock`  | Deployment environment choice: `mock`, `preview`, `development` or `production`; only `mock` is implemented today.       |
| `domain`       | `all`   | Comma-separated domain IDs or `all` for an unconstrained selector.                                                       |
| `project`      | `all`   | Comma-separated project IDs or `all` for an unconstrained selector.                                                      |
| `app`          | `all`   | Comma-separated `configuration/apps/<workflow-id>` folder IDs, app slugs or `builtin:` app IDs, or `all`.                |
| `widget_group` | `all`   | Comma-separated widget group IDs or `all` for an unconstrained selector.                                                 |
| `widget`       | `all`   | Comma-separated widget types, federation containers, Nx project names or widget names, or `all`.                         |
| `version`      | empty   | Optional semver used to build proposed release IDs per selected project; mock uses `0.0.0-mock.<run_number>` when empty. |
| `reason`       | empty   | Optional deployment reason recorded in mock metadata and reserved for future audit records.                              |

All workflow inputs are passed to scripts through environment variables.
The workflow uses `contents: read` permissions and a concurrency group scoped to the selected environment with `cancel-in-progress: false`.

### Selection

Selection resolution runs in the `resolve` job before any build and after `npx nx run projects:check` and `npx nx run releases:check` pass as fail-closed gates.
`domain` filters `widget.domainId`, `project` filters `widget.projectId`, and `widget_group` filters `widget.widgetGroupDirectory`.
`widget` matches widget type, federation container, Nx project name and widget name.
`app` resolves unique widget types from all workspaces in `configuration/apps/<workflow-id>/composition.json`, checks consistency with the `app.json` workspaces and may span multiple owning projects and domains.
A workflow-only app's `ownerProjectId` is never treated as a widget deployment target.

An empty selector or `all` is unconstrained, and populated selectors are unioned and deduplicated by widget type.
Selected widgets sort deterministically by project ID then widget type and group into one matrix entry per owning project with its release ID and registered integration suites.
Unknown tokens fail before any build and list the available values, and a selection that matches no widgets also fails clearly.

### Mock destination and artifacts

The `mock` environment is the only implemented adapter.
Its non-routable origin is `https://widgets.mock.invalid`, optionally overridden by the `WIDGETS_MOCK_ORIGIN` repository variable.
Planned asset paths include the environment, project ID, widget type and version under `/widgets/mock/<project>/<widget>/<version>/`, and asset output is staged under `dist/widgets-deploy/mock/<projectId>/`.

The `deploy` job runs one matrix entry per resolved project with `fail-fast: false`.
For each project it builds the selected widget Nx projects with `NX_TUI=false NX_DAEMON=false` while preserving the Nx dependency graph, verifies build outputs under `dist/apps/widgets/<widget>/browser`, and runs `tools/deploy/deploy-widgets.mjs` for the project and environment.
The mock publisher verifies build outputs, computes directory digests with the release helpers, stages assets, writes `mock-deployment-manifest.json` and produces `proposed-release.json` inside the project output directory.
The manifest records the environment, project, widgets, versions, digests, build commit, run metadata, planned mock remote URLs and reason.
The proposed descriptor records the mocked remote entries but keeps `testEvidence` empty because mock runs do not claim passed integration evidence.
Each matrix job uploads `widgets-deploy-<environment>-<projectId>` and appends project, widget, digest and mock destination details to `GITHUB_STEP_SUMMARY`.

### Safety rules

The mock phase only validates, builds and mock-packages selected widgets.
It does not run Playwright or widget integration suites, make network calls, publish real assets, create Git tags or write to `configuration/releases`, `configuration/environments` or any reviewed configuration record.
Required integration suites are recorded in the deployment plan so future real-environment publishing can enforce test evidence before promoting a release.

### Future adapters

`preview`, `development` and `production` fail fast with an environment-adapter-not-configured error before any build.
Non-mock environments enforce each selected project's `supportedEnvironments`.
Production additionally checks `productionOnboarding.approvedProjects`, production release approvers and passed required launch gates in [launch-gates.md](../configuration/docs/launch-gates.md) before reporting that the production adapter is not configured.
Implement a real environment adapter in `tools/deploy/widget-environments.mjs` and wire it through `tools/deploy/widget-deployment/deploy-project-widgets.mjs` before publishing real widget assets, and keep release descriptor, pointer and tag changes behind the release validation and launch gate process.

### Module layout

Internal modules are grouped into `plan/`, `selection/`, `environments/`, `repository/` and `widget-deployment/`; root scripts `build-showcase.mjs`, `build-storybook.mjs`, `deploy-widgets.mjs`, `resolve-widget-deployment.mjs`, `resolve-environment.mjs`, `publish-github-pages.mjs`, `publish-production.mjs`, `serve-static.mjs`, `environments.mjs`, `widget-selection.mjs` and `widget-environments.mjs` stay at the package root as entrypoints and facades.

`tools/deploy/widget-selection.mjs` is the stable selection facade over `selection/selection-values.mjs` for token normalization, app identifiers, available values and deterministic ordering, and `selection/selection-matchers.mjs` for ordered widget dimension matching, app expansion and problem formatting.
`tools/deploy/resolve-widget-deployment.mjs` is the stable plan CLI and facade over `plan/deployment-config.mjs`, `plan/deployment-apps.mjs`, `plan/deployment-version.mjs`, `plan/deployment-plan.mjs`, `plan/deployment-plan-output.mjs` and `plan/deployment-cli.mjs`.
`tools/deploy/deploy-widgets.mjs` is the stable deployment CLI and facade over `widget-deployment/deploy-project-widgets.mjs`, `widget-deployment/widget-build-verification.mjs`, `widget-deployment/deployment-staging.mjs`, `widget-deployment/proposed-descriptor.mjs`, `widget-deployment/deployment-manifest.mjs` and `widget-deployment/deploy-widgets-cli.mjs`.
`tools/deploy/widget-environments.mjs` is the stable environment facade and readiness loader over `environments/widget-environment-profiles.mjs` for environment constants, mock origin resolution, planned destination URLs and environment profile resolution, `environments/widget-environment-validation.mjs` for production launch gate requirements and per-environment project validation, and `environments/deployment-run-metadata.mjs` for GitHub Actions run metadata.
`tools/deploy/repository/git.mjs` owns git command execution, workspace root resolution, current commit lookup, repository inference, GitHub run URLs and committer configuration, and `repository/tags.mjs` computes the next date-stamped deployment tag, checks local and remote tag availability and creates and pushes annotated deployment tags.
Selection values, matchers, plan outputs, version resolution, manifest records, proposed descriptor records, environment profiles, environment validation rules and run metadata are pure modules that take plain data and return values without reading files or process state; filesystem access, staging and CLI output stay in the loader, use-case and CLI modules.

## Widget release stream

Widget remotes follow the project-scoped release model in [widget-release-model.md](../configuration/docs/widget-release-model.md).
The release model defines immutable asset publication, per-project environment pointers, catalogue snapshots, promotion, rollback and an audited disable control.
Configure production widget hosting, identity, storage, credentials and named release approvers before enabling production promotion.
A project that declares `production` in `configuration/projects/<project-id>.json` must be listed in `productionOnboarding.approvedProjects` and have passed evidence for the required launch gates; `npx nx run projects:check` rejects production support without that approval, and the pilot evidence requires a hosted cross-domain smoke test and a demonstrated project-scoped rollback.

- **Build once and publish immutable assets.** `node tools/releases/publish-release.mjs --descriptor configuration/releases/<project-id>/<release-id>.json` copies built assets from `dist/apps/widgets/<widget>/browser` to `dist/widgets-registry/widgets/<project>/<widget>/<version>/` and verifies the recorded `sha256` digest.
  Existing paths with different content are rejected.
  The local widget gateway serves these paths under `http://localhost:4300/releases/...` with immutable cache headers.
- **Release descriptors and pointers.** Reviewed descriptors live in `configuration/releases/<project-id>/<release-id>.json`; non-production pointers live in `configuration/environments/<environment>/pointers.json` and are seeded into the local backend.
  A descriptor pins the project's approved widgets, build commit and passed test evidence covering its registered integration suites, including the combined research workflow smoke test.
- **Catalogue snapshots.** `GET /api/catalogues/:environment` returns one `catalogueRevision` with access-filtered entries assembled from active project releases without executing remotes.
  The host pins that revision for its page session until reload, and renders a `widget-unavailable` placeholder for a disabled entry while preserving its placement and persisted state.
- **Promotion and rollback.** `PUT /api/environments/:environment/pointers/:projectId` advances only that project's pointer after checking the release approver teams from `configuration/projects/<project-id>.json`, the expected revision and host compatibility.
  `POST /api/environments/:environment/pointers/:projectId/rollback` restores the recorded previous release only when the failed release is current.
  Stale revisions return `409`, non-approvers `403` and incompatible releases `400`.
- **Composition promotion.** Workspace admins author shared compositions through the admin-only `Compositions` tab, and workflow maintainers can author through the composition API; both export and import versioned definitions and promote them to a supported environment through `PUT /api/environments/:environment/compositions/:workflowId` after catalogue, access and interop validation.
  Composition promotion uses owner-project maintainer and reviewer teams rather than widget release rights, records separate `definitionRevision` and `publicationRevision` evidence, and rejects unavailable, restricted or incompatible references with `400` before recording a partial publication; see [widget-release-model.md](../configuration/docs/widget-release-model.md) and [composition authoring](../apps/showcase/docs/compositions.md).
- **Availability control and audit.** Core maintainer teams can disable or restore an active widget with a reason and expected catalogue revision through `PUT /api/environments/:environment/disabled-widgets/:widgetType`; every selection action is recorded in `GET /api/releases/audit`.
- **Promotion tags.** Widget promotion uses its own Git tag convention when live release promotion is enabled: `deploy/<environment>/widgets/<project-id>/<yyyy.MM.dd>-<n>`.
  This stream is separate from Showcase and Storybook deployment tags; local pointer promotion does not create tags.

GitHub Pages deployments remain demos and previews that point at local services or a preview manifest.
They are not the production widget registry.
Production promotion must use the chosen immutable asset storage, record approvals per project and environment, verify host compatibility and verify `testEvidence` before advancing a production pointer.

### Local widget release verification

```sh
npx nx run releases:check
npx nx run releases:test
node tools/releases/check-releases.mjs --verify-assets
npm run test:release
```

Run `npm run stop:local` before `npm run test:release` when backend routes, release fixtures, seeded state or the widget gateway changed.
`npm run test:release` builds and publishes the fixture releases, starts the local backend, gateway and showcase, and runs `tests/release/release-catalogue.spec.ts` and `tests/release/release-resilience.spec.ts`, including the only-used-widget loading and failed-remote isolation checks recorded as launch-gate evidence.

## Local widget deployment verification

Validate the local widget release fixtures, compatibility rules, pointers, catalogue snapshots and immutable assets:

```sh
npx nx run releases:check
npx nx run releases:test
npm run test:release
```

Resolve a widget deployment plan and run a local mock deployment for a selected project:

```sh
node tools/deploy/resolve-widget-deployment.mjs --environment mock --domain investment-research --json
node tools/deploy/resolve-widget-deployment.mjs --environment mock --app research-workspace --plan deployment-plan.json
node tools/deploy/deploy-widgets.mjs --plan deployment-plan.json --project issuer-research --environment mock
```
