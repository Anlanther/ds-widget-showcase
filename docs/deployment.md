# Manual Deployments

Showcase and Storybook are deployed manually through separate workflows with an environment choice.
Each deployment runs verification and artifact tests before publishing and creating an environment-scoped git tag.

## Environments and targets

| Environment    | Target    | Workflow                      | Endpoint                                                                 | Tag stream                          |
| -------------- | --------- | ----------------------------- | ------------------------------------------------------------------------ | ----------------------------------- |
| `github-pages` | Showcase  | `manual-deploy-showcase.yml`  | `https://<owner>.github.io/<repository>/showcase/`                       | `deploy/github-pages/showcase/...`  |
| `github-pages` | Storybook | `manual-deploy-storybook.yml` | `https://<owner>.github.io/<repository>/storybook/`                      | `deploy/github-pages/storybook/...` |
| `production`   | Showcase  | `manual-deploy-showcase.yml`  | `PRODUCTION_SHOWCASE_URL`, placeholder `https://showcase.example.com/`   | `deploy/production/showcase/...`    |
| `production`   | Storybook | `manual-deploy-storybook.yml` | `PRODUCTION_STORYBOOK_URL`, placeholder `https://storybook.example.com/` | `deploy/production/storybook/...`   |

A future `widgets` target can reuse the same workflow family and environment model.
GitHub Pages targets share one `gh-pages` site with separate target directories, while production targets have their own independent endpoints.

Both manual workflows call [the shared deployment workflow](../.github/workflows/reusable-build-and-deploy.yml) and expose an `environment` choice input with `github-pages` and `production`.
The input defaults to `github-pages`.

## Triggering a deployment

1. Open GitHub Actions and select `Manual - Build and deploy Showcase` or `Manual - Build and deploy Storybook`.
2. Choose `github-pages` or `production` as the environment.
3. Trigger the workflow manually from the branch or commit to deploy.
4. Wait for verification, artifact tests, publishing, and tag creation to finish.

The shared workflow runs:

- Environment resolution and validation.
- The same static checks as CI.
- Target functional tests using local mock services.
- The environment-specific build.
- The built-artifact smoke test for the selected environment.
- Publishing only after all previous steps pass.
- Tag creation only after publishing succeeds.

## Environment configuration

`tools/deploy/environments.mjs` resolves each environment and target and validates it.
`tools/deploy/resolve-environment.mjs` prints the resolved configuration or writes `DEPLOY_*` variables to `GITHUB_ENV` for workflow steps.

### GitHub Pages configuration

- Base paths are `/<repository>/showcase/` and `/<repository>/storybook/`.
- Showcase runtime configuration points at local services:
    - `remoteManifestUrl`: `http://localhost:4300/module-federation.manifest.json`
    - `apiBaseUrl`: `http://localhost:4400`
    - `apiAuthMode`: `bearer`
    - `useHashRouting`: `true`
- Repository variables `SHOWCASE_REMOTE_MANIFEST_URL`, `SHOWCASE_API_BASE_URL`, `SHOWCASE_API_AUTH_MODE`, `SHOWCASE_USE_HASH_ROUTING`, and `PAGES_PUBLIC_ORIGIN` override the defaults when needed.
- Use `SHOWCASE_API_BASE_URL=same-origin` to resolve an empty same-origin API base.

Published GitHub Pages Showcase expects these local processes to be running on the browser machine:

```sh
LOCAL_BACKEND_ALLOWED_ORIGINS="https://<owner>.github.io" npx nx run local-backend:serve
npx nx run local-widget-host:serve
npx nx run local-widget-host:serve-widgets
```

The local backend allows localhost origins by default and needs the GitHub Pages origin in `LOCAL_BACKEND_ALLOWED_ORIGINS`.
The local widget gateway and local backend send private-network preflight headers so an HTTPS Pages page can call HTTP localhost services in browsers that enforce Private Network Access.
Cross-origin sessions use an in-memory bearer session reference instead of a cross-site cookie, so reloading the tab signs the user in again.

### Production configuration

Production URLs, live service endpoints, and the hosting adapter are not chosen yet, so placeholders are provided and all values are overridable with repository variables.

| Variable                                  | Placeholder default                                           | Purpose                                                             |
| ----------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------- |
| `PRODUCTION_SHOWCASE_URL`                 | `https://showcase.example.com/`                               | Showcase production endpoint                                        |
| `PRODUCTION_STORYBOOK_URL`                | `https://storybook.example.com/`                              | Storybook production endpoint                                       |
| `PRODUCTION_SHOWCASE_BASE_PATH`           | Derived from endpoint path, normally `/`                      | Optional Showcase base path override                                |
| `PRODUCTION_STORYBOOK_BASE_PATH`          | Derived from endpoint path, normally `/`                      | Optional Storybook base path override                               |
| `PRODUCTION_SHOWCASE_REMOTE_MANIFEST_URL` | `https://widgets.example.com/module-federation.manifest.json` | Live widget manifest URL                                            |
| `PRODUCTION_SHOWCASE_API_BASE_URL`        | `https://api.example.com`                                     | Live API base URL; use `same-origin` for an empty API base          |
| `PRODUCTION_SHOWCASE_API_AUTH_MODE`       | `cookie`                                                      | Production API auth mode placeholder                                |
| `PRODUCTION_SHOWCASE_USE_HASH_ROUTING`    | `true`                                                        | Production hash routing; production has no SPA history fallback yet |

Production validation requires HTTPS URLs, rejects localhost endpoints, and requires Showcase and Storybook endpoints to be distinct.
Production Showcase defaults to `apiAuthMode: "cookie"` and hash routing because production hosting currently has no SPA history fallback.
If production later gains SPA fallback, set `PRODUCTION_SHOWCASE_USE_HASH_ROUTING=false`.

Live service prerequisites:

- The live widget manifest and widget `remoteEntry.js` assets must allow the Showcase production origin through CORS.
- The live API must be same-origin, same-site with appropriate cookie attributes, or cross-origin with credentials and CORS configured for the Showcase origin.
- Production Showcase does not use the local bearer session fallback when `apiAuthMode` is `cookie`.

The production publish job runs with GitHub Environment `production`, which can scope production credentials and add required reviewers if desired.
Production publishing is currently a placeholder in `tools/deploy/publish-production.mjs`.
That script validates configuration, source, and tag availability, then fails with a clear message before creating a tag until the real hosting adapter is implemented.
Replace `publishProductionArtifact` with the chosen upload or sync implementation, for example an SSH/rsync release swap or a cloud storage/CDN adapter.

## Publishing behavior

### GitHub Pages

- Uses a `gh-pages` branch publishing model instead of a whole-site Pages artifact because each target preserves sibling directories.
- Replaces only the selected target directory, writes `.nojekyll`, updates `deployments.json`, and regenerates the landing page.
- Serializes GitHub Pages publishing with the shared `github-pages-publish` concurrency group.
- The first deployment creates the `gh-pages` branch automatically.

### Production

- Deploys each target to its own endpoint, so the two production targets can use independent concurrency groups.
- The implementation must be atomic or otherwise safe, keep the previous release for rollback, serve hashed assets with immutable caching, and serve `index.html` and `runtime-config.json` without long-lived caching.
- Purge CDN paths for `index.html` and `runtime-config.json` when a CDN is used.

## Git tags

Each deployment creates one annotated tag in its environment and target stream:

```text
deploy/github-pages/showcase/2026.12.20-1
deploy/github-pages/storybook/2026.12.20-1
deploy/production/showcase/2026.12.20-1
deploy/production/storybook/2026.12.20-1
```

The date is the UTC deployment date and the suffix increments for same-day deployments in the same environment and target.
Tags share the `deploy/` namespace and group by environment, target, and date, making different frequencies and dates easy to inspect while avoiding Nx release tag collisions.
The tag points at the verified commit and records the environment, target, endpoint URL, commit, and workflow run in its message.
When production publishing is still the placeholder, no production tag is created.

## Showcase deployment details

Showcase is built with the environment base path and a generated [runtime-config.json](../apps/showcase/public/runtime-config.json).
The runtime configuration supplies `remoteManifestUrl`, `apiBaseUrl`, `apiAuthMode`, and `useHashRouting`.
If the manifest fails to load, Showcase logs the error and still bootstraps without remotes so the shell renders instead of a blank page.
The Showcase entry also defines `globalThis.ngDevMode` when missing so a production host can load development widget remotes from local widget dev servers.

## Storybook deployment details

Storybook is built with `STORYBOOK_BASE_PATH` set to the environment base path through Vite `base` in [the Storybook config](../libs/design-system/ui/.storybook/main.ts).
The static output is written to `dist/storybook/design-system`, and the explicit `static-storybook` target serves that directory locally.
The deployment gate verifies that the manager page loads and opens every story from `index.json` to confirm it renders without page or console errors.

## Local verification commands

The deployment scripts that use `tools/date-service.mjs` require the date service Node build.
Run `npx nx run date-service:node-build` before running them manually; the publish workflows run this build automatically.

Build and test Showcase for GitHub Pages:

```sh
node tools/deploy/build-showcase.mjs --environment github-pages
npm run test:deploy-showcase
```

Build and test Showcase for production:

```sh
node tools/deploy/build-showcase.mjs --environment production
DEPLOY_ENVIRONMENT=production DEPLOY_BASE_PATH=/ npm run test:deploy-showcase
```

Build and test Storybook for GitHub Pages:

```sh
node tools/deploy/build-storybook.mjs --environment github-pages
npm run test:deploy-storybook
```

Build and test Storybook for production:

```sh
node tools/deploy/build-storybook.mjs --environment production
DEPLOY_ENVIRONMENT=production DEPLOY_BASE_PATH=/ npm run test:deploy-storybook
```

`npm run test:pages-showcase` and `npm run test:storybook` remain aliases for the deployment smoke scripts.
[serve-static.mjs](../tools/deploy/serve-static.mjs) serves a built directory at a base path for tests and local inspection.
[publish-github-pages.mjs](../tools/deploy/publish-github-pages.mjs) and [publish-production.mjs](../tools/deploy/publish-production.mjs) perform publishing and tag creation and can be run manually with `--target`, `--source`, and an optional `--tag`.
[resolve-environment.mjs](../tools/deploy/resolve-environment.mjs) prints the resolved environment configuration with `--json`.

## One-time repository setup

- Enable GitHub Pages in repository settings with source `Deploy from a branch`, branch `gh-pages`, folder `/`.
- Ensure the workflow token may push to `gh-pages` and create tags, which the `contents: write` permission in each manual workflow grants unless repository rules override it.
- Create a GitHub Environment named `production` and add production repository variables and any future hosting secrets or protection rules.
