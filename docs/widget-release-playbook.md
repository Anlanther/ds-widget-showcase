# Widget Release Playbook

This guide walks through creating and promoting an immutable widget release, then covers rollback and availability scenarios.
It describes the local release model and API; production hosting, identity and approval setup remain launch prerequisites.

For the record contracts and compatibility rules, see [widget-release-model.md](../configuration/docs/widget-release-model.md).
For the release commands and endpoint reference, see [releases.md](../tools/releases/docs/releases.md) and [local-backend.md](../tools/local-backend/docs/local-backend.md).
For every GitHub Actions workflow and its triggers, see [workflows.md](./workflows.md).
Use the `release-manager` skill when triggering or explaining releases from a prompt.

## What counts as a widget release

A widget release is an immutable set of built widget assets described by a project release descriptor.
An environment pointer selects one descriptor for one project, and the host reads a catalogue snapshot assembled from active project pointers.
Promoting one project's pointer does not rebuild the host or change another project's pointer.

This is separate from:

- Showcase and Storybook deployments, which use the manual deployment workflows in [deployment.md](./deployment.md).
- Shared composition publication, which publishes a workflow definition and does not release its referenced widgets. See [composition authoring](../apps/showcase/docs/compositions.md).
- Disabling a widget, which changes availability without changing its release pointer.

## What runs where

| Activity                              | Runs where                                                                               | Effect                                                                                                                                         |
| ------------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Validate release records              | `npx nx run releases:check` locally and in the `CI` workflow                             | Checks descriptors, pointers, host profile, metadata and compatibility. Publishes nothing and changes no pointer.                              |
| Test release tooling                  | `npm run test:tools` and `npx nx run releases:test`                                      | Unit and contract tests for validation, compatibility, catalogue behaviour, promotion and rollback.                                            |
| Build and publish widget assets       | Developer shell commands                                                                 | Widget builds produce remote assets; `publish-release.mjs` copies them to immutable versioned paths, verifies digests and writes a descriptor. |
| Register and promote a widget release | Authenticated local-backend API requests                                                 | `POST /api/releases` registers a descriptor; `PUT /api/environments/:environment/pointers/:projectId` advances one project's pointer.          |
| Deploy Showcase or Storybook          | Manually dispatched GitHub Actions workflows                                             | Build, test, publish a site target and create an environment-scoped tag. Never publishes widget assets or promotes widget pointers.            |
| Run release browser tests             | `npm run test:release` locally, and in CI when the E2E planner selects the release suite | Prepares fixture assets and runs the release Playwright specs. Never promotes a release for users.                                             |

GitHub Actions validates changes and runs tests; widget release publication and promotion are driven by local commands and authenticated API requests.
The [`manual-deploy-widgets.yml`](../.github/workflows/manual-deploy-widgets.yml) workflow is a mock deployment scaffold: it resolves widget selection by domain, project, app, widget group or widget, groups widgets by owning project, validates and builds the selected Nx projects, and writes per-project mock deployment manifests and proposed release descriptors.
It does not publish real widget releases, advance pointers, roll or disable a widget, and only the `mock` environment is implemented; `preview`, `development` and `production` fail fast with an environment-adapter-not-configured error, with production also surfacing launch-gate and approval requirements.
See [deployment.md](./deployment.md) for the site workflows and [widget-deployment.md](./widget-deployment.md#widget-deployments) for the widget workflow inputs, selection rules and safety rules.

## Publish and promote a release

The commands below use the `issuer-research` project, which supports `preview` and `development` and registers `tests/compositions/research-workspace.spec.ts` as an integration suite.
Substitute your project's actual environments, widget builds and registered integration suites.

### 1. Check project and release prerequisites

Before building, check `configuration/projects/<project-id>.json` for:

- The widgets owned by the project and the environments it supports.
- The `releaseApprovers` teams for the target environment.
- Every registered integration suite marked `integration: true`.

Each widget's metadata must satisfy the current host contract and shared-runtime requirements.
The release descriptor validator checks those fields against the host profile and rejects missing or failed registered integration-suite evidence.

### 2. Build the widgets and run their registered suites

Build every widget remote owned by the project.
For `issuer-research` the Nx project names are `widgets-security-search` and `widgets-credit-ratings`:

```sh
npx nx build widgets-security-search
npx nx build widgets-credit-ratings
npm run test:visual -- tests/compositions/research-workspace.spec.ts
```

Run all other registered integration suites for the project as well.
The build output must exist under `dist/apps/widgets/<widget>/browser` before asset publication.

### 3. Publish assets and create a descriptor

Choose a new version and release ID for each build, and never reuse an existing versioned asset path for changed content.

```sh
node tools/releases/publish-release.mjs \
  --project issuer-research \
  --version 1.4.0 \
  --evidence "tests/compositions/research-workspace.spec.ts|npm run test:visual -- tests/compositions/research-workspace.spec.ts" \
  --write-descriptor
```

Use one `--evidence "<suite-path>|<passing-command>"` argument for each registered integration suite.
The command copies assets to immutable paths under `dist/widgets-registry/widgets/issuer-research/<widget>/1.4.0/`, verifies their digests, and writes `configuration/releases/issuer-research/issuer-research-1.4.0.json`.
Review the descriptor and its digests; never edit a published descriptor to match new assets.

### 4. Validate the descriptor and published assets

```sh
npx nx run releases:check
npx nx run releases:test
node tools/releases/check-releases.mjs --verify-assets
```

If a check fails, fix the build, metadata, compatibility or evidence problem, and create a new version if the assets were already published.
Do not bypass validation by editing an existing release record or overwriting an immutable asset path.

### 5. Register the descriptor

Register the complete descriptor with `POST /api/releases` using an authenticated session belonging to a maintainer or reviewer for the project.
The request body is the JSON content of the generated descriptor.
The local backend validates it and rejects an already registered release ID with `409`.

In the fixture-based local setup, descriptors under `configuration/releases/` are loaded when the backend starts or resets.
Use the endpoint when exercising a new release against a running backend; do not register a seeded descriptor a second time.

### 6. Read the current pointer, then promote

Read `GET /api/environments/development/pointers/issuer-research` and use its current `revision` as `expectedRevision`; the `1` below is an example, not a value to copy blindly.
Then send `PUT /api/environments/development/pointers/issuer-research`:

```json
{
    "releaseId": "issuer-research-1.4.0",
    "expectedRevision": 1,
    "reason": "Promote issuer research 1.4.0"
}
```

The session must belong to a team in the project's `releaseApprovers` list for `development`.
On success the backend advances only the `issuer-research` pointer, records the former release as `previousReleaseId`, increments the environment catalogue revision and appends an audit entry.
Check the response and `GET /api/catalogues/development`.
The host pins one catalogue revision per page session, so reload the host to observe a changed catalogue in an already-open session.

### 7. Verify the promoted release

Open the Showcase workflow that uses the widgets and verify the expected behavior, then run the release-level browser coverage:

```sh
npm run test:release
```

The release tests exercise the deployed-catalogue path and immutable assets without relying on widget development servers.

## Worked cases

### Case A: Promote one project without affecting another

The seeded release test promotes `issuer-research-1.3.0` in `development` from pointer revision `1`.
The pointer advances to revision `2` while `portfolio-exposure` remains on `portfolio-exposure-1.1.0` at revision `1`, and only the issuer research widgets move to version `1.3.0` in the new catalogue snapshot.
Promote the project that owns the changed widgets, not a global widget bundle or the Showcase host.

### Case B: Roll back the current failed promotion

Roll back only after confirming the failed release is still the current pointer.
For the seeded promotion above, send `POST /api/environments/development/pointers/issuer-research/rollback`:

```json
{
    "expectedRevision": 2,
    "failedReleaseId": "issuer-research-1.3.0",
    "reason": "Rollback after failed verification"
}
```

The backend restores the recorded previous release, advances the pointer and catalogue revisions, and leaves other project pointers unchanged.
The expected revision and failed release ID prevent a rollback from undoing a newer concurrent promotion.

### Case C: Stale or unauthorized promotion

A stale `expectedRevision` returns `409` and does not change the pointer.
Read the current pointer again, review the intervening change, then decide whether to submit a new promotion; do not blindly retry with the latest revision.
A session without a team in the target project's environment-specific `releaseApprovers` list receives `403`; use an authorized release approver rather than changing the request to bypass the check.
An incompatible descriptor or missing required test evidence is rejected before activation with `400`.

### Case D: Disable a widget without rolling back the project

Disabling is for an availability incident when the project pointer should remain unchanged.
A core maintainer sends `PUT /api/environments/development/disabled-widgets/security-search` with the current catalogue revision:

```json
{
    "disabled": true,
    "expectedCatalogueRevision": 2,
    "reason": "Remote is failing health checks"
}
```

The disabled widget appears as an unavailable entry with the recorded reason, while placements and saved state remain intact.
Restore it with the same endpoint, `disabled: false`, the new current catalogue revision and a reason.
Both actions are recorded in the release audit; use project-pointer rollback instead when the release itself should be reverted.

### Case E: Publish a composition that uses released widgets

Composition publication is not a widget release.
A workflow maintainer publishes a versioned composition after validating it against the environment's active catalogue; this does not change any widget pointer.
Follow [composition authoring](../apps/showcase/docs/compositions.md) for that separate workflow.

## Local testing and production boundary

Run `npm run stop:local` before `npm run test:release` if backend code, release fixtures, seeded state or the widget gateway changed.
The release test command builds the fixture widget projects, publishes their fixture releases, starts the required local services and runs the release Playwright specs.

The seeded project examples exercise `preview` and `development`.
Production promotion requires configured production hosting and storage, identity, named release approvers, supported-project approval and passed launch-gate evidence.
See [launch-gates.md](../configuration/docs/launch-gates.md) and [deployment.md](./deployment.md) before treating a local promotion as a production release.
