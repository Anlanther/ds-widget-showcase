# GitHub Actions Workflows

This document describes every GitHub Actions workflow in `.github/workflows/`, what each one does, how it is triggered and what it does not do.
For deployment environments, widget selection, publishing behavior and tag rules, see [deployment.md](./deployment.md) and [widget-release-playbook.md](./widget-release-playbook.md).
Use the `release-manager` skill when triggering or explaining workflows, deployments or widget releases from a prompt.

## Workflow overview

| File                                                                                  | Display name                          | Trigger                                                                    | Purpose                                                                                                        |
| ------------------------------------------------------------------------------------- | ------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| [`ci.yml`](../.github/workflows/ci.yml)                                               | `CI`                                  | Pull requests, pushes to `main`, nightly schedule and `workflow_dispatch`. | Runs static validation, workspace tooling tests, lint, build and registry-planned Playwright E2E suites.       |
| [`manual-deploy-showcase.yml`](../.github/workflows/manual-deploy-showcase.yml)       | `Manual - Build and deploy Showcase`  | `workflow_dispatch` with an `environment` choice.                          | Builds, tests, publishes and tags a Showcase site deployment through the shared reusable workflow.             |
| [`manual-deploy-storybook.yml`](../.github/workflows/manual-deploy-storybook.yml)     | `Manual - Build and deploy Storybook` | `workflow_dispatch` with an `environment` choice.                          | Builds, tests, publishes and tags a Storybook site deployment through the shared reusable workflow.            |
| [`manual-deploy-widgets.yml`](../.github/workflows/manual-deploy-widgets.yml)         | `Manual - Deploy Widgets`             | `workflow_dispatch` with widget selection and environment inputs.          | Resolves, validates, builds and mock-packages selected widgets per owning project; only `mock` is implemented. |
| [`reusable-build-and-deploy.yml`](../.github/workflows/reusable-build-and-deploy.yml) | `Reusable - Build and deploy`         | `workflow_call` from the manual Showcase and Storybook workflows.          | Shared build, artifact test, artifact upload and environment-specific publish jobs for site targets.           |

`reusable-build-and-deploy.yml` is not directly dispatchable.
Widget release descriptor publication, environment pointer promotion, rollback and widget disable are not GitHub Actions workflows; they use local commands and authenticated local-backend API requests as described in [widget-release-playbook.md](./widget-release-playbook.md).

## Workflow constraints

- New and existing workflows must stay independent of developer-local devcontainer configuration: never read or depend on `.devcontainer/devcontainer.json` or `.devcontainer/` in a workflow, and never make CI or validation gates depend on it. Declare the runner, image and environment explicitly in the workflow instead; see [ADR 0005](./adr/0005-widget-layout-generator-local-development-and-tests.md).
- Devcontainer port synchronization stays an optional local command (`npx nx run ports:sync-devcontainer`), not a CI step, and `npx nx run ports:check` must continue to validate ports without reading devcontainer configuration.

## `ci.yml`

`CI` validates changes and runs the affected E2E suites.
It runs on pull requests, pushes to `main`, a nightly schedule at `03:00` UTC and manual dispatch.

The manual `workflow_dispatch` inputs are `suite`, defaulting to `all`, and `full`, a boolean defaulting to `true`.
A named `suite` selects that suite on dispatch; `full` or the schedule runs every E2E suite and widget-local target.
Pull request labels `run-all-e2e` and `skip-e2e` override the affected-suite plan, except release-critical suites are not skipped.
Concurrency uses `ci-${{ github.ref }}` with `cancel-in-progress: true`.

Jobs:

1. `verify` checks out the repository, installs Node 24 and runs `npm ci`.
   It then runs generated token checks, `npx nx run projects:check`, `npx nx run releases:check`, `npx nx run ports:check`, `npx nx run interop:check-docs`, `npx nx run docs:check`, `npm run test:tools`, `npx nx run-many -t lint`, `npm run lint:styles` and `npx nx run-many -t build --skip-nx-cache`.
2. `e2e-plan` runs `tools/test-plan/plan-e2e.mjs` with pull request base and head commits, manual suite or full inputs, schedule or `full` runs, or `HEAD~1..HEAD` for other events.
   It emits the E2E matrix output, skips execution when only `skip-e2e` applies, and appends the plan JSON to `GITHUB_STEP_SUMMARY`.
3. `e2e` runs one matrix entry per affected root suite or widget-local target when the matrix is not empty.
   It installs Playwright Chromium, prepares Debian font fallback for root, release and deployment configs, executes the suite command, runs `npm run stop:local` and uploads `playwright-report-<suiteId>` when a report exists.

CI validates and tests the repository; it does not publish site deployments, publish immutable widget release assets, promote widget pointers or create deployment tags.
E2E planning rules live in [plan-e2e.md](../tools/test-plan/docs/plan-e2e.md) and the testing conventions in [testing.md](./testing.md).

## `manual-deploy-showcase.yml`

`Manual - Build and deploy Showcase` is a manual `workflow_dispatch` workflow for Showcase site deployments.
Its `environment` choice input accepts `github-pages` and `production` and defaults to `github-pages`.
The workflow requests `contents: write` permissions and calls `reusable-build-and-deploy.yml` with `target: showcase` and the selected environment.

It delegates all build, artifact test, publishing and tag creation to the reusable workflow.
It does not publish widget release assets or change widget environment pointers.

## `manual-deploy-storybook.yml`

`Manual - Build and deploy Storybook` is a manual `workflow_dispatch` workflow for Storybook site deployments.
Its `environment` choice input accepts `github-pages` and `production` and defaults to `github-pages`.
The workflow requests `contents: write` permissions and calls `reusable-build-and-deploy.yml` with `target: storybook` and the selected environment.

It delegates all build, artifact test, publishing and tag creation to the reusable workflow.
It does not publish widget release assets or change widget environment pointers.

## `reusable-build-and-deploy.yml`

`Reusable - Build and deploy` is called by the manual Showcase and Storybook workflows with required `target` and `environment` string inputs.
It contains three jobs:

1. `verify-and-build` maps repository variables for both site environments into environment variables, checks out the repository, installs Node 24 and runs `npm ci`.
   It resolves the deployment environment with `tools/deploy/resolve-environment.mjs --github-env`, installs Playwright Chromium, builds the target with `tools/deploy/build-<target>.mjs`, tests the built artifact with `npm run test:deploy-<target>`, and uploads the `deploy-<environment>-<target>` artifact from `dist/apps/showcase/browser` or `dist/storybook/design-system`.
2. `publish-github-pages` runs only for `environment == 'github-pages'`.
   It checks out with full history, installs Node 24, downloads the artifact, and runs `tools/deploy/publish-github-pages.mjs --target <target> --source pages-artifact` to update the target directory on `gh-pages` and create the environment-scoped deployment tag.
   It serializes publishing with the `github-pages-publish` concurrency group and `cancel-in-progress: false`.
3. `publish-production` runs only for `environment == 'production'` in the GitHub Environment `production`.
   It downloads the artifact and runs `tools/deploy/publish-production.mjs --target <target> --source pages-artifact`.
   The production publisher remains a placeholder that validates configuration, source and tag availability, then fails before creating a tag until a real hosting adapter is implemented.
   Its concurrency group is scoped per target with `cancel-in-progress: false`.

Site deployment environments, runtime configuration, endpoints, artifact tests and tag formats are documented in [deployment.md](./deployment.md).

## `manual-deploy-widgets.yml`

`Manual - Deploy Widgets` is a manual `workflow_dispatch` workflow for selected widget deployments.
Its inputs are `environment`, defaulting to `mock` with choices `mock`, `preview`, `development` and `production`, the selectors `domain`, `project`, `app`, `widget_group` and `widget` each defaulting to `all`, and optional `version` and `reason` strings.
Only `mock` is implemented today.
All inputs are passed to scripts through environment variables.
The workflow uses `contents: read` permissions and the `manual-deploy-widgets-<environment>` concurrency group with `cancel-in-progress: false`.

Jobs:

1. `resolve` checks out the repository, installs Node 24 and runs `npm ci`.
   It runs `npx nx run projects:check` and `npx nx run releases:check` as fail-closed gates, then runs `tools/deploy/resolve-widget-deployment.mjs --plan deployment-plan.json --github-output --github-summary`.
   The resolver fails before any build on unknown tokens or selections that match no widgets, groups selected widgets by owning project, records required integration suites and mock destinations, writes matrix and selection outputs, and produces `deployment-plan.json`.
   The job uploads the `widget-deployment-plan` artifact.
2. `deploy` runs one matrix entry per resolved project with `fail-fast: false` and is skipped when no widgets are selected.
   Each matrix job downloads the plan, builds the selected widget Nx projects with `NX_TUI=false NX_DAEMON=false` while preserving the Nx dependency graph, verifies build outputs under `dist/apps/widgets/<widget>/browser`, and runs `tools/deploy/deploy-widgets.mjs` for the project and environment.
   The mock publisher writes `mock-deployment-manifest.json`, a proposed `proposed-release.json`, and staged assets under `dist/widgets-deploy/mock/<projectId>/`.
   Each job uploads a `widgets-deploy-<environment>-<projectId>` artifact and appends project, widget, digest and mock destination details to `GITHUB_STEP_SUMMARY`.

The mock phase only validates, builds and mock-packages widgets.
It does not run Playwright or widget integration suites, make network calls, publish real assets, create Git tags or write reviewed configuration records.
`preview`, `development` and `production` fail fast with an environment-adapter-not-configured error, and production also surfaces launch-gate and approval requirements.
Widget selection semantics, mock paths, safety rules and future adapters are documented in [widget-deployment.md](./widget-deployment.md#widget-deployments) and [widget-release-model.md](../configuration/docs/widget-release-model.md).

## Choosing between workflow execution and local release commands

| Goal                                                            | Where to run it                                                                                                                    |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Validate a change, run tests, lint and build                    | `ci.yml`, or local `npx nx run projects:check`, `releases:check`, `npm run test:tools` and lint/build commands.                    |
| Deploy the Showcase or Storybook site target                    | Manual site workflow through `gh workflow run` or the GitHub Actions UI.                                                           |
| Build, validate and mock-package selected widget projects       | `manual-deploy-widgets.yml` with `environment: mock`.                                                                              |
| Publish immutable widget release assets and create a descriptor | Local `tools/releases/publish-release.mjs` commands after building and running registered integration suites.                      |
| Register a descriptor, promote a pointer, roll back or disable  | Authenticated local-backend API requests after release validation; see [widget-release-playbook.md](./widget-release-playbook.md). |

## Submission and permissions summary

| Workflow                        | Permissions        | Concurrency                                             | External mutation                                                   |
| ------------------------------- | ------------------ | ------------------------------------------------------- | ------------------------------------------------------------------- |
| `ci.yml`                        | Repository default | `ci-<ref>`, cancel in progress                          | None; uploads Playwright reports only.                              |
| `manual-deploy-showcase.yml`    | `contents: write`  | Inherited from reusable jobs                            | Delegates to the reusable site deployment workflow.                 |
| `manual-deploy-storybook.yml`   | `contents: write`  | Inherited from reusable jobs                            | Delegates to the reusable site deployment workflow.                 |
| `reusable-build-and-deploy.yml` | Caller permissions | `github-pages-publish` or `production-publish-<target>` | Publishes site targets and creates deployment tags when successful. |
| `manual-deploy-widgets.yml`     | `contents: read`   | `manual-deploy-widgets-<environment>`, no cancellation  | Writes local mock artifacts only.                                   |
