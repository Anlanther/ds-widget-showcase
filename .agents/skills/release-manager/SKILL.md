---
name: release-manager
description: Triggers and explains GitHub Actions workflows, Showcase and Storybook site deployments, widget mock deployments and widget release publication, promotion, rollback or disable actions from a user prompt. Covers choosing the right workflow or release path, collecting required inputs, checking release descriptors, environment pointers, compatibility and production launch gates, and reporting run or API evidence. Use when asked to deploy Showcase, Storybook or widgets, run CI or a specific suite, publish or promote a widget release, roll back or disable a widget, or answer questions about release workflows, environments, tags, descriptors, pointers, compatibility or release readiness.
---

# Release Manager

This skill owns triggering and explaining repository workflows and release actions from a user prompt.
Its guiding principle is to choose the correct release stream, verify current release state before acting, confirm mutating actions, and never claim success without run or API evidence.

Every path is relative to the project root.
Read `docs/workflows.md` first for every workflow file and its inputs.
Read `docs/deployment.md` for site and widget deployment environments, inputs, selection, mock output and tags.
Read `docs/widget-release-playbook.md` for widget release publication, registration, promotion, rollback and disable steps, and `configuration/docs/widget-release-model.md` for record contracts and compatibility rules.
Read `configuration/docs/launch-gates.md` before any production claim or approval change, and `tools/releases/docs/releases.md` with `tools/local-backend/docs/local-backend.md` for release commands and API authorization.
Read `docs/adr/0012-manual-deployments-and-tags.md`, `docs/adr/0026-deployed-widget-catalogue-and-per-project-release-pointers.md`, `docs/adr/0027-release-compatibility-policy.md`, `docs/adr/0031-workflow-expansion-launch-gates-and-pilot-measurements.md` and `docs/adr/0038-manual-widget-deployment-workflow.md` when the question is about why the release model or workflow is designed this way.

This skill operates existing workflows and release tools; it does not edit release policy, project records, launch gates or reviewed release records as a side effect.
Use `domain-manager` for project, ownership or launch-gate record changes, `adr-creator` for design decisions and `doc-manager` for documentation changes.

## 1. Classify the request

Classify the prompt before running anything:

| Request type                                   | Action path                                                                                                    |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Release or workflow question                   | Read the matching docs and current records, then answer with evidence. Do not mutate state.                    |
| Validate, test, lint or build                  | Use local validation commands or dispatch `ci.yml` when the user asks for a GitHub Actions run.                |
| Deploy Showcase or Storybook                   | Dispatch `manual-deploy-showcase.yml` or `manual-deploy-storybook.yml` with an environment input.              |
| Deploy widgets                                 | Dispatch `manual-deploy-widgets.yml` with selectors; currently only `environment: mock` is implemented.        |
| Publish an immutable widget release            | Build, run integration suites, run `tools/releases/publish-release.mjs`, validate, then report the new record. |
| Register, promote, roll back or disable widget | Use authenticated local-backend API requests with current revisions and required team membership.              |

Do not treat site deployment, widget release publication, composition publication and widget disable as the same release stream; state which stream applies when answering.

## 2. Resolve the target and verify current state

1. Read the current records before answering or acting:
    - `configuration/projects/<project-id>.json` for `supportedEnvironments`, `releaseApprovers`, `e2eSuites` and widget ownership.
    - `configuration/releases/<project-id>/` for existing release IDs and descriptors.
    - `configuration/environments/<environment>/pointers.json` for seeded pointers and revisions.
    - `configuration/launch-gates.json` for required gates, pilot evidence and `productionOnboarding.approvedProjects`.
    - `configuration/host/runtime-profile.json` for host contract and singleton compatibility inputs.
2. Check the working tree and branch before workflow dispatch with `git --no-optional-locks status --short` and `git branch --show-current`.
   Default `gh workflow run` to the current branch unless the user names another ref or commit.
3. Identify exact targets from the prompt, not guesses:
    - Showcase or Storybook: target and `environment` (`github-pages` or `production`).
    - Widget deployment: `environment` (`mock` only today), selectors `domain`, `project`, `app`, `widget_group`, `widget`, optional `version` and `reason`.
    - Widget release: `projectId`, `version`, `releaseId`, target environment and required integration suites.
4. Ask one focused question when a required target, environment or version is missing.
   Never invent a version, release ID, run result or release ownership.

## 3. Trigger workflows or release actions

### GitHub Actions dispatch

Before dispatching, confirm the workflow, ref and inputs with the user when the run publishes a site target, uses `production` or otherwise mutates external state.
Check `gh auth status` and `gh workflow list` when `gh` is available.
If `gh` is unavailable, give the exact GitHub Actions workflow name and input values for the UI instead of pretending to dispatch.

Use these prompts as dispatch patterns:

```sh
gh workflow run ci.yml --ref <branch> -f suite=all -F full=true
gh workflow run ci.yml --ref <branch> -f suite=compositions-research-workspace -F full=false
gh workflow run manual-deploy-showcase.yml --ref <branch> -f environment=github-pages
gh workflow run manual-deploy-storybook.yml --ref <branch> -f environment=production
gh workflow run manual-deploy-widgets.yml --ref <branch> -f environment=mock -f domain=investment-research
gh workflow run manual-deploy-widgets.yml --ref <branch> -f environment=mock -f app=research-workspace -f version=1.4.0 -f reason="Smoke deployment"
```

Omitted widget selector inputs default to `all`; named selectors are additive and unknown tokens fail before build.
`manual-deploy-widgets.yml` does not publish real assets, create tags or write configuration; `preview`, `development` and `production` fail with an environment-adapter-not-configured error.
`manual-deploy-showcase.yml` and `manual-deploy-storybook.yml` call `reusable-build-and-deploy.yml`; the production publisher is still a placeholder that fails before tag creation.

After dispatch, report the run ID or URL and status:

```sh
gh run list --workflow <workflow-file> --limit 5
gh run watch <run-id>
gh run view <run-id> --log-failed
```

Report artifact names such as `deploy-<environment>-<target>`, `widget-deployment-plan`, `widgets-deploy-<environment>-<projectId>` and `playwright-report-<suiteId>`, and state which steps failed if a run fails.

### Widget release publication

Widget release publication is a local command flow, not a GitHub Actions workflow.
Follow [widget-release-playbook.md](../../../docs/widget-release-playbook.md) in order:

1. Read the project record and widget metadata; confirm `supportedEnvironments`, `releaseApprovers` and every registered `integration` suite.
2. Build every widget remote owned by the project with Nx and run every registered integration suite.
3. Publish immutable assets and write a new descriptor only after confirming the version and build output with the user:

    ```sh
    node tools/releases/publish-release.mjs \
      --project <project-id> \
      --version <semver> \
      --evidence "<suite-path>|<passing-command>" \
      --write-descriptor
    ```

4. Validate the result:

    ```sh
    npx nx run releases:check
    npx nx run releases:test
    node tools/releases/check-releases.mjs --verify-assets
    ```

Never overwrite an existing versioned asset path, reuse a version for changed content or edit an existing release descriptor.
When the change is only mock deployment validation, use `manual-deploy-widgets.yml` with `environment: mock` instead of publishing a real release.

### Register, promote, roll back or disable

These actions require a running local backend, an authenticated session with the required team membership and current revision checks.
Use the exact endpoint contracts and request bodies in [widget-release-playbook.md](../../../docs/widget-release-playbook.md) and [local-backend.md](../../../tools/local-backend/docs/local-backend.md).

- Register a new descriptor with `POST /api/releases` as a project maintainer or reviewer; duplicate release IDs return `409`.
- Read the current pointer revision before promotion with `GET /api/environments/:environment/pointers/:projectId`.
- Promote with `PUT /api/environments/:environment/pointers/:projectId` using the current `expectedRevision`, target `releaseId` and a reason.
- Roll back with `POST /api/environments/:environment/pointers/:projectId/rollback` using the current revision and optional `failedReleaseId`.
- Disable or restore with `PUT /api/environments/:environment/disabled-widgets/:widgetType` using the current catalogue revision and a non-empty reason.
- Treat `409` as a concurrent change: re-read state and report it instead of retrying blindly; treat `403` as missing approver team membership and `400` as validation or evidence failure.
- Do not promote production until the project supports `production`, has explicit production approvers, appears in `productionOnboarding.approvedProjects` and has passed required launch-gate evidence.
  Production hosting and real widget environment adapters are not configured; do not claim a production release was completed when the prefix requires launch work.

Confirm with the user before any registry write, pointer change, rollback or disable action.

## 4. Answer release questions

Answer from the current docs and records, not memory:

| Question topic                                                     | Read first                                                                                                                        |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| What each workflow does and how to trigger it                      | `docs/workflows.md` and the workflow YAML file                                                                                    |
| Site environments, endpoints, tags and Showcase/Storybook behavior | `docs/deployment.md` and `docs/adr/0012-manual-deployments-and-tags.md`                                                           |
| Widget deployment inputs, selection and mock destination           | `docs/deployment.md#widget-deployments`, `docs/adr/0038-manual-widget-deployment-workflow.md`                                     |
| Widget release publication, promotion, rollback, disable           | `docs/widget-release-playbook.md` and `configuration/docs/widget-release-model.md`                                                |
| Compatibility and host contract rules                              | `configuration/docs/widget-release-model.md`, `tools/releases/docs/releases.md` and ADR 0027                                      |
| Production readiness and approvals                                 | `configuration/docs/launch-gates.md`, `configuration/launch-gates.json` and project records                                       |
| What is currently released in an environment                       | `configuration/releases/`, `configuration/environments/` and `GET /api/catalogues/:environment` when the local backend is running |

State the distinction between repository fixtures and deployed state, and between a seeded pointer and a running backend snapshot.
Do not infer that a release is active from a descriptor file alone; check the environment pointer or catalogue.

## 5. Validation checklist

- The chosen stream is correct: CI, site deployment, widget mock deployment, widget release publication or local-backend pointer action.
- Workflow, ref, inputs and any target environment were resolved from the prompt and confirmed for mutating actions.
- Current project records, release records, pointers and launch gates were read before acting or answering.
- No version, release ID or evidence was invented; immutable assets and descriptors were not overwritten.
- Mock widget deployment was not presented as a real asset publication, and production was not claimed without approval and passed gates.
- Run IDs, statuses, artifacts or API responses were verified and reported; failed or unverified items are called out explicitly.

## 6. Report

- For questions: give the direct answer, cite the docs and records used, and note anything unverified.
- For workflow dispatches: report workflow file, ref, inputs, run ID or URL, status, artifacts and any failure step.
- For widget release actions: report project, release ID, version, environment, descriptor path, validation commands, before and after pointer or catalogue revisions and audit outcome.
- For blocked actions: state the exact missing prerequisite, such as an unconfigured production adapter, missing approver team, missing launch gate evidence, missing descriptor or stale revision.
