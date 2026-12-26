# ADR 0012: Manual Deployments and Deployment Tags

## Status

Accepted

The deployment workflow was later simplified: static checks and functional Playwright tests run in CI, while the shared deployment workflow resolves the environment, builds the target artifact derived from the `target` input, tests the built artifact and publishes it.

Partially superseded by [ADR 0038](./0038-manual-widget-deployment-workflow.md) for widget deployment workflow naming, per-project selection, the mock widget environment and future widget adapters; the Showcase and Storybook workflow family, shared reusable workflow and deployment tag decisions remain in effect.

## Date

2026-12-20

## Scope

- `showcase`
- `storybook`
- `deployment`
- `github-actions`
- `github-pages`
- `production`
- `local-backend`
- `local-widget-host`

## Context

Showcase and Storybook need manual deployments with tests required to pass before anything is published.
Showcase and Storybook are triggered separately and can be deployed at different frequencies and dates, and a future widget deployment workflow is expected.
The deployments need two selectable environments: `github-pages` for the existing shared Pages site and `production` for live services and independent Showcase and Storybook endpoints.

A GitHub repository has only one Pages site, so publishing either target with a whole-site artifact would remove the other target.
The deployed GitHub Pages Showcase also needs to point at the developer's locally running widget gateway and local backend because there is no hosted widget deployment destination yet.
An HTTPS GitHub Pages page calling `http://localhost` introduces cross-origin, Private Network Access, and cross-site session concerns, and a production Showcase build loading development widget remotes exposed a missing `ngDevMode` global.

Production hosting, production endpoint URLs, and live API origin and cookie details are not chosen yet, so they need clearly marked placeholders and environment-driven configuration that can be filled in later.
Production hosting does not currently provide SPA history fallback, so production Showcase uses hash routing for now.

Git tags must record published versions and make the deployment environment and target obvious without conflicting with Nx release tags.
The existing authentication decision in [ADR 0011](./0011-authentication-access-and-roles.md) forbids storing tokens or refresh tokens in browser storage, and the local widget development decision in [ADR 0008](./0008-local-widget-development-and-ports.md) defines the local gateway on port `4300`.

## Decision

### Workflow family and deployment environments

- Add `Manual - Build and deploy Showcase` and `Manual - Build and deploy Storybook` as separate `workflow_dispatch` workflows, with `manual-deploy-<target>.yml` file names, an `environment` choice input with `github-pages` and `production` options, and one shared reusable [deployment workflow](../../.github/workflows/reusable-build-and-deploy.yml).
- Default the workflow input to `github-pages` so existing use remains one click, and keep future `Manual - Build and deploy Widgets` as another thin wrapper around the same shared workflow.
- Keep one `gh-pages` branch with per-target directories `showcase/`, `storybook/`, and later `widgets/`, plus a generated landing page at the site root, because independent GitHub Pages deployments must preserve sibling target directories.
- Publish production Showcase and Storybook to their own endpoints, configured through repository variables and deployed independently of the Pages site.
- Resolve environment configuration in one shared module under `tools/deploy/` so builds, tests, tags, and publishers agree on endpoints, base paths, runtime configuration, and validation rules.
- Validate production configuration before building: URLs must use HTTPS, must not point at localhost, Showcase and Storybook endpoints must be distinct, and Showcase runtime configuration must come from explicit production values rather than localhost defaults.

### Verification before publishing

- Run the repository static checks from CI before deploying: generated token check, lint, style lint, and a workspace build.
- Run target functional tests before building the deployable artifact, then test the built artifact at its selected environment base path before publishing.
- For `github-pages`, run the Showcase Playwright suites and the built Showcase smoke test against the local widget gateway and local backend with bearer sessions and hash routing.
- For `production`, keep functional tests on local mocks and make the built Showcase artifact test validate production layout, HTTPS runtime configuration, absence of localhost values, base href, and boot with mocked network responses so deployment verification does not write to live production services.
- Run the Storybook story smoke suite against the built Storybook at the selected environment base path.
- Create and push the deployment tag only after publishing succeeds, so failed verification or publishing leaves no deployment tag.

### Deployment tags

- Use environment-scoped date tags in the shared namespace `deploy/<environment>/<target>/<YYYY.MM.DD>-<n>`, for example `deploy/github-pages/showcase/2026.12.20-1` or `deploy/production/storybook/2026.12.20-1`.
- Keep an independent daily sequence per environment and target so targets can deploy on different dates and frequencies, while the shared prefix keeps the related tag family obvious and avoids Nx release tag collisions.
- Point the annotated tag at the verified commit and include the environment, target, endpoint URL, commit, and workflow run in the tag message.
- Publish the tag only after a successful Pages or production publish; the production placeholder publisher creates no tag while publishing is unimplemented.

### GitHub Pages environment

- Use a `gh-pages` branch deployment instead of a whole-artifact Pages action because each target must preserve its sibling directories when deployed independently.
- Serialize GitHub Pages publishing with a shared `github-pages-publish` concurrency group and have the publisher replace only its target directory, write `.nojekyll`, update `deployments.json`, preserve everything else, and regenerate the landing page.
- Build Showcase with `/<repository>/showcase/` and Storybook with `/<repository>/storybook/` base paths.
- Point GitHub Pages Showcase runtime configuration at `http://localhost:4300/module-federation.manifest.json` and `http://localhost:4400` with bearer auth mode and hash routing, while same-origin local development keeps the HttpOnly cookie mode.
- Add Private Network Access preflight headers to the local gateway and local backend, restrict local backend CORS to localhost origins plus `LOCAL_BACKEND_ALLOWED_ORIGINS`, and keep the cross-origin session reference in memory only to preserve [ADR 0011](./0011-authentication-access-and-roles.md).

### Production environment

- Configure production endpoints, base paths, and live Showcase service URLs through repository variables, with clearly marked placeholder defaults in `tools/deploy/environments.mjs` until the real infrastructure is chosen.
- Default production Showcase runtime configuration to `apiAuthMode: "cookie"`, hash routing enabled because production has no SPA history fallback, and configurable HTTPS manifest and API URLs; allow `same-origin` as an API URL placeholder value for a future same-origin `/api` proxy.
- Use a placeholder production publisher in `tools/deploy/publish-production.mjs` that validates configuration, source, and tag availability, then fails with a clear message until the hosting adapter is implemented.
- Run the production publish job with GitHub Environment `production` for scoped credentials and optional approval, and keep its concurrency group per target because production endpoints are independent.
- Document live service prerequisites: manifest and remote-entry CORS, same-origin or same-site API cookies with CORS credentials, and route or hash routing decisions.

### Showcase runtime configuration and Storybook base path

- Build Showcase with an env-driven `baseHref` and write `runtime-config.json` from the resolved deployment environment before artifact tests and publishing.
- Add a runtime configuration file loaded before the remote manifest, with defaults for same-origin local development and deployment values generated into the built artifact.
- Make remote manifest loading non-fatal and continue bootstrapping Showcase with no remotes when loading fails, so the shell and widget failure states render instead of a blank page.
- Set `globalThis.ngDevMode` to `false` when undefined in the Showcase entry so a production host can load development widget remotes from local widget dev servers.
- Apply an optional `STORYBOOK_BASE_PATH` through Vite `base` in the Storybook config so static Storybook works under either environment base path.
- Point the explicit `static-storybook` target at `dist/storybook/design-system`, matching the build output.

## Alternatives considered

- **Deploy with a whole-site Pages artifact action** - rejected because each deployment would replace the entire site and erase Showcase or Storybook when the other target deploys.
- **Create separate repositories or separate Pages sites per target** - rejected because the targets belong to one repository and one deployment family.
- **Combine both builds in one workflow only** - rejected because Showcase and Storybook are triggered separately at different frequencies and dates.
- **Hardcode the production hosting adapter and URLs now** - rejected because the production hosting mechanism, endpoints, and live API origin are not decided; placeholders and environment-driven configuration keep the rest of the pipeline ready.
- **Reuse the GitHub Pages bearer and localhost runtime configuration for production** - rejected because production points at live services and must use production endpoints with cookie auth by default.
- **Use history routing for production without server support** - rejected because production has no SPA fallback; hash routing stays enabled until the host can rewrite unknown paths.
- **Use one shared version sequence for all environments and targets** - rejected because independent deployments would create gaps or conflicts; the shared namespace with per-environment and per-target sequences keeps the relation obvious without coupling versions.
- **Use semantic version tags managed like Nx releases for deployment artifacts** - rejected because manual date-based deployments do not map to library release semantics and could collide with Nx release tags.
- **Publish Showcase at the Pages site root and Storybook at a subpath** - rejected in favour of symmetric target subpaths, a generated landing page, and simpler directory preservation.
- **Use a static manifest for the Pages Showcase** - rejected because the deployed host must point at the developer's local widget gateway rather than a fixed remote host.
- **Proxy local services through GitHub Pages** - rejected because GitHub Pages is static hosting and cannot proxy to localhost.
- **Require a cookie for cross-origin Pages sessions** - rejected because third-party cookie restrictions make a cross-site localhost cookie unreliable; an in-memory bearer reference is used only for the cross-origin local mode.
- **Store the cross-origin session reference in sessionStorage** - rejected because [ADR 0011](./0011-authentication-access-and-roles.md) forbids browser storage for session credentials.
- **Add a new Storybook test framework dependency** - rejected because Playwright is already installed and a built-Storybook smoke suite covers every story without another tool.
- **Record production deployment decisions in a separate ADR** - rejected because this extends the deployment topic already owned by ADR 0012, so the decision is consolidated here without duplicate records.

## Consequences

### Positive

- Showcase and Storybook can be deployed from the same workflow family to either the shared GitHub Pages site or separate production endpoints.
- GitHub Pages deployments remain non-destructive and independent, while production deployments can target separate endpoints with environment-scoped configuration.
- Every deployment is gated by static checks, target tests, and built-artifact tests, and a deployment tag exists only for commits that were published.
- Deployment tags group by environment, target, and date, making different frequencies and dates easy to inspect.
- Production placeholders let the environment-aware build, tests, and tags be implemented before hosting and live URLs are finalized.
- Storybook works from either environment base path and every story is smoke-tested before publishing.

### Negative

- Production publishing cannot complete until the hosting adapter, production URLs, and live service configuration are supplied.
- Deployed GitHub Pages Showcase requires the local backend, widget gateway, and widget dev servers on the browser machine, and the user must allow the Pages origin in `LOCAL_BACKEND_ALLOWED_ORIGINS`.
- Reloading a cross-origin GitHub Pages Showcase session signs the user in again because the bearer session reference is memory-only.
- Production Showcase uses hash routing until production hosting supports SPA history fallback.
- The `gh-pages` branch is a generated deployment branch that must stay writable by GitHub Actions and must not be edited by hand.
- Published Storybook smoke tests load every story and add significant time to the Storybook deployment.

### Neutral

- The first GitHub Pages deployment bootstraps `gh-pages`; repository settings must select that branch as the Pages source.
- Production publishing uses the GitHub Environment `production` for scoped credentials and optional approval.
- A future Widgets workflow can reuse the shared deployment workflow and publishers without changing existing environment or target directories.
- Production endpoint defaults are intentional placeholders in `tools/deploy/environments.mjs` and deployment documentation.

## References

- [deployment.md](../deployment.md)
- [ADR 0008: Local Widget Development and Ports](./0008-local-widget-development-and-ports.md)
- [ADR 0011: Authentication, Access, and Roles](./0011-authentication-access-and-roles.md)
- [manual-deploy-showcase.yml](../../.github/workflows/manual-deploy-showcase.yml)
- [manual-deploy-storybook.yml](../../.github/workflows/manual-deploy-storybook.yml)
- [reusable-build-and-deploy.yml](../../.github/workflows/reusable-build-and-deploy.yml)
- [environments.mjs](../../tools/deploy/environments.mjs)
- [resolve-environment.mjs](../../tools/deploy/resolve-environment.mjs)
- [publish-github-pages.mjs](../../tools/deploy/publish-github-pages.mjs)
- [publish-production.mjs](../../tools/deploy/publish-production.mjs)
- [serve-static.mjs](../../tools/deploy/serve-static.mjs)
- [runtime-config.ts](../../apps/showcase/src/app/core/config/runtime-config.ts)
- [api-base-url.interceptor.ts](../../apps/showcase/src/app/core/config/api-base-url.interceptor.ts)
- [Storybook main.ts](../../libs/design-system/ui/.storybook/main.ts)
- [showcase.spec.ts](../../tests/deployment/showcase.spec.ts)
- [storybook.spec.ts](../../tests/storybook/storybook.spec.ts)
