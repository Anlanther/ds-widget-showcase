# ADR 0009: Deployments, Releases, and Compatibility

## Status

Accepted

## Scope

- `showcase`
- `storybook`
- `widget`
- `deployment`
- `releases`
- `github-actions`
- `github-pages`
- `production`
- `local-backend`
- `local-widget-host`
- `tooling`
- `configuration`

## Context

Showcase, Storybook, and widgets need manual deployments gated by verification, without destructive publishing to a shared GitHub Pages site.
Widgets deploy independently per owning project, while the deployed catalogue must not execute remote code to discover metadata.
Independent host and remote builds require explicit compatibility rules.
Production hosting, endpoints, credentials, storage, and named release approvers are not decided yet and remain launch work.

## Decision

### Manual deployment workflow family and deployment tags

- Provide separate `workflow_dispatch` workflows for Showcase, Storybook, and Widgets; keep Showcase and Storybook thin wrappers around one shared reusable deployment workflow with an `environment` choice input defaulting to `github-pages`.
- Resolve environment configuration in `tools/deploy/` so builds, tests, tags, and publishers agree on endpoints, base paths, runtime configuration, and validation, and validate production configuration before building (HTTPS URLs, no localhost, distinct endpoints, explicit production runtime values).
- Run repository static checks (generated token check, lint, style lint, workspace build) and target functional tests before building the deployable artifact, then test the built artifact at its environment base path before publishing, creating and pushing the deployment tag only after publishing succeeds.
- Use environment-scoped date tags in the namespace `deploy/<environment>/<target>/<YYYY.MM.DD>-<n>` with independent per-environment and per-target daily sequences, point the annotated tag at the verified commit, include environment, target, endpoint, commit, and run in the message, and publish only after a successful publish.
- Publish GitHub Pages targets to per-target directories (`showcase/`, `storybook/`, later `widgets/`) on one `gh-pages` branch with a generated landing page, serialize publishing with a `github-pages-publish` concurrency group, replace only the target directory, inject the deployment tag, deployment timestamp, and endpoint into the published Showcase `runtime-config.json`, write `.nojekyll` and `deployments.json`, and preserve everything else.
- Point GitHub Pages Showcase runtime configuration at `http://localhost:4300/module-federation.manifest.json` and `http://localhost:4400` with bearer auth and hash routing, add Private Network Access preflight headers to the local gateway and backend, restrict backend CORS to localhost origins plus `LOCAL_BACKEND_ALLOWED_ORIGINS`, and keep the cross-origin session reference in memory only.
- Configure production endpoints, base paths, and service URLs through repository variables with clearly marked placeholders, default production runtime config to `apiAuthMode: "cookie"` and hash routing, use a placeholder production publisher that fails clearly until hosting is implemented, and run the production publish job with GitHub Environment `production` and per-target concurrency.
- Build Showcase with an env-driven `baseHref` and a `runtime-config.json` loaded before the remote manifest, make manifest loading non-fatal, set `globalThis.ngDevMode` when undefined for production hosts loading dev remotes, apply an optional `STORYBOOK_BASE_PATH` through Vite `base` with `static-storybook` pointing at `dist/storybook/design-system`, and serve local `runtime-config.json` with merged package version, git commit, and served timestamp through Showcase dev-server middleware without modifying the checked-in file.

### Released widget catalogue and per-project pointers

- Add `configuration/host/runtime-profile.json` and versioned release descriptors at `configuration/releases/<project-id>/<release-id>.json` pinning `schemaVersion`, `projectId`, `releaseId`, `buildCommit`, passed `testEvidence`, and widget release entries with stable widget identity, version, immutable `remoteEntry` URL, digests, display metadata, normalized `frame` defaults, `hostContractRange`, `requiredSingletons`, `stateSchemaVersion`, `publishes`, and `subscribes`.
- Require registered integration suites to appear in passed test evidence, publish built widget assets to immutable paths `dist/widgets-registry/widgets/<project>/<widget>/<version>/` with digest verification and no overwrites, serve them through the local gateway under `/releases/...` with immutable caching, and keep witness environment pointers under `configuration/environments/<environment>/pointers.json`.
- Store release descriptors, environment pointers, catalogue snapshots, disabled widgets, and release audit entries as separate backend state records seeded from `configuration/` and restored by `POST /api/dev/reset`.
- Register descriptors through validated `POST /api/releases` requiring project maintainer or reviewer teams, promote with `PUT /api/environments/:environment/pointers/:projectId` requiring `expectedRevision` and release approver teams (stale revisions `409`, non-approvers `403`, invalid releases `400`), updating only that `(environment, projectId)` pointer and that environment's catalogue revision.
- Roll back through `POST /api/environments/:environment/pointers/:projectId/rollback` restoring `previousReleaseId` only when expected revision and optional `failedReleaseId` match.
- Disable and restore widgets through `PUT /api/environments/:environment/disabled-widgets/:widgetType` with a reason and expected catalogue revision, restricted to core maintainer teams and recorded in the release audit.
- Serve `GET /api/catalogues/:environment` as one revisioned access-filtered snapshot assembled from active release descriptors without executing remote code.
- Extend runtime configuration with optional `catalogueUrl` and `allowedRemoteOrigins`; when set, skip the development manifest, fetch the catalogue, validate metadata, register only approved non-disabled remote entries, and pin the revision until reload; render a `widget-unavailable` placeholder with the recorded reason and keep its placement and persisted state intact.
- Check the remote widget resource error state before reading its value so a failed remote renders a retryable placeholder without throwing or blocking sibling widgets or workspaces.

### Release compatibility policy

- Export `WIDGET_HOST_CONTRACT_VERSION` from `@shared-state/shared-state`, extend `WidgetMetadata` with `hostContractRange`, `requiredSingletons`, `stateSchemaVersion`, and `frame`, declare them in every widget metadata file and generator template, and validate all optional fields in `isWidgetMetadata()` and the data-only metadata reader.
- Record the current host contract version, installed shared-runtime singleton versions, and approved remote origins in `configuration/host/runtime-profile.json`, and require `projects:check` and `releases:check` to keep the profile and `WIDGET_HOST_CONTRACT_VERSION` aligned.
- Validate release entries against the widget inventory so widget type, container, owning project, display metadata, capabilities, host contract, singleton requirements, and state schema version match metadata.
- Require immutable remote-entry paths `/releases/widgets/<project>/<widget>/<version>/remoteEntry.js` on approved origins without query strings or fragments.
- Implement minimal semver range satisfaction in `tools/releases/records/semver.mjs` and require the host contract version and every installed singleton version to satisfy its range; reject unknown singletons, invalid ranges, duplicate widget types or containers, unapproved origins, mismatched ownership, and missing or failed integration evidence before catalogue publication.
- Keep state schema versions in release descriptors and require rollback procedures to keep widget state readable across the rollback window or document recovery; treat `loaded-first` sharing as local preview behavior only.
- When the host contract changes across a major version, update widget metadata, release fixture descriptors, pointers, and compatibility tests together as a coordinated cutover; keep incompatible historical records out of active pointers and document any archival policy.

### Manual widget deployment workflow and mock environment

- Add `.github/workflows/manual-deploy-widgets.yml` named `Manual - Deploy Widgets` with only `workflow_dispatch`, `contents: read`, an environment-scoped concurrency group, an `environment` choice of `mock`, `preview`, `development`, or `production` defaulting to `mock`, and inputs for `domain`, `project`, `app`, `widget_group`, `widget`, `version`, and `reason` passed through environment variables.
- Group selected widgets by owning `projectId` as the deployment and build unit with proposed release ID `<projectId>-<version>` and registered integration suites recorded in the plan; never treat a workflow-only `ownerProjectId` as a deployment target.
- Union and deduplicate selectors: an empty or `all` selector is unconstrained; match `domain`, `project`, `widget_group`, `widget` (type, container, Nx project, or widget name), and `app` (workflow folder ID, app slug, or `builtin:` ID expanding every composition workspace widget type); sort deterministically by project then widget type, and fail before any build on unknown tokens or empty matches, listing available values.
- Keep selection logic in `tools/deploy/` matching local widget host semantics without importing its code, separate a `resolve` job from a per-project `deploy` matrix job (`fail-fast: false`), and run `projects:check` and `releases:check` as fail-closed gates.
- In `resolve`, write `deployment-plan.json`, set matrix and selection outputs, upload the plan artifact, and append a readable summary. In `deploy`, build selected Nx projects with `NX_TUI=false NX_DAEMON=false` without excluding dependencies, verify outputs at `dist/apps/widgets/<widget>/browser`, invoke `tools/deploy/deploy-widgets.mjs`, upload `widgets-deploy-<environment>-<projectId>`, and append details to the step summary.
- Define environment profiles and validation in `tools/deploy/widget-environments.mjs`; mock runs validate, build, and stage under `dist/widgets-deploy/mock/<projectId>/` with a non-routable origin such as `https://widgets.mock.invalid` (overridable with `WIDGETS_MOCK_ORIGIN`), writing a mock manifest and a proposed release descriptor without writing reviewed configuration, network calls, Git tags, or passed test evidence.
- Allow `mock` for any selected widget project; enforce `supportedEnvironments` for other environments, check production approvals and launch gates from [ADR 0008](./0008-project-ownership-workflows-compositions-and-lifecycle.md), fail `preview`, `development`, and `production` fast with an adapter-not-configured error before building, and include deployment tooling tests in `npm run test:tools`.

## Alternatives considered

- **Deploy with a whole-site Pages artifact or separate Pages sites per target** - rejected because independent deployments must preserve sibling targets in one repository.
- **Combine all builds in one workflow or use one version sequence for all targets** - rejected because targets deploy independently at different frequencies.
- **Hardcode production hosting and URLs now or use history routing without server support** - rejected because production infrastructure is undecided and has no SPA fallback.
- **Use semantic version tags for deployments or store cross-origin sessions in storage** - rejected because date tags avoid Nx release collisions and credentials must not be in browser storage.
- **Read the latest `deployments.json` from a running Showcase build** - rejected because an already-loaded older build would report a newer deployment's tag and timestamp instead of the deployment metadata baked into the artifact it is serving.
- **Keep the static manifest as the deployed catalogue or execute remotes during discovery** - rejected because it executes code, lacks immutability, and cannot express per-project pointers.
- **Use one global mutable release pointer, overwrite versioned paths, or allow arbitrary remote origins** - rejected because independent promotion, rollback, and host policy need per-project immutable pointers.
- **Model disable as a pointer change or filter the catalogue by domain or project** - rejected because disable is an audited availability control and catalogue search stays cross-domain.
- **Rely on successful builds or `loaded-first` sharing as compatibility proof** - rejected because independent builds can share incompatible contracts and the strategy masks version skew.
- **Pin every widget to one exact host version or add a full semver dependency** - rejected because ranges allow compatible host releases and the workspace uses a small range subset.
- **Deploy all widgets as one bundle or use a thin wrapper around the site workflow** - rejected because widgets release per owning project with integration evidence.
- **Implement real preview, development, and production adapters now or run Playwright in mock deployments** - rejected because hosting and approvers are undecided and mock only validates, builds, and packages.
- **Ignore unknown selector tokens or write reviewed records and tags in mock mode** - rejected because typos must fail closed and mock output is an artifact.

## Consequences

- Showcase, Storybook, and widgets deploy independently with static checks, functional tests, built-artifact tests, and tags only for published commits.
- GitHub Pages deployments are non-destructive, and production publishing remains blocked by placeholders until hosting, URLs, and approvers are decided.
- Deployed catalogue entries resolve to immutable builds recorded in per-project descriptors, promotions and rollbacks affect only one project pointer, and disabling leaves an audit trail.
- Incompatible releases fail before activation with actionable messages, and the host has manifest preview and data-only catalogue discovery modes.
- Mock widget deployments validate builds, compute digests, and produce manifests and proposed descriptors, while non-mock environments fail fast until adapters exist.

## References

- [deployment.md](../deployment.md)
- [workflows.md](../workflows.md)
- [widget-release-playbook.md](../widget-release-playbook.md)
- [widget-release-model.md](../../configuration/docs/widget-release-model.md)
- [launch-gates.md](../../configuration/docs/launch-gates.md)
- [releases.md](../../tools/releases/docs/releases.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- [module-federation.md](../../apps/showcase/docs/module-federation.md)
- [widget-metadata.md](../../libs/shared-state/docs/widget-metadata.md)
- [release-manager skill](../../.agents/skills/release-manager/SKILL.md)
- `tools/deploy/environments.mjs`
- `tools/deploy/widget-selection.mjs`
- `tools/deploy/deploy-widgets.mjs`
- `tools/releases/records/semver.mjs`
- `.github/workflows/manual-deploy-showcase.yml`
- `.github/workflows/manual-deploy-storybook.yml`
- `.github/workflows/manual-deploy-widgets.yml`
- `.github/workflows/reusable-build-and-deploy.yml`
