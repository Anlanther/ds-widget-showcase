# ADR 0028: CI Port Validation Independent of Devcontainer Configuration

## Status

Accepted

The ARM64 Debian container and font normalization now run in the CI `e2e` job alongside the visual and widget end-to-end suites; deployment verification runs on `ubuntu-latest` and only tests the built artifact.

## Date

2026-12-25

## Scope

- `CI`
- `tooling`
- `ports`
- `deployment`
- `Playwright`
- `visual-tests`

## Context

`.devcontainer` is ignored by Git and may contain developer-local configuration.
The CI workflow runs `ports:check` in a clean checkout, where `.devcontainer/devcontainer.json` is not guaranteed to exist.
Reading that file as part of the check caused CI to fail before validating the committed port registry and widget configuration.
The user requires workflows and their checks to be independent of personal devcontainer configuration.

The manual deployment workflow also runs Playwright visual baselines.
On the default x64 `ubuntu-latest` runner, the authorize-page screenshot differed from its baseline by 2%, exceeding the configured 1% threshold.
Moving verification to ARM64 Debian reduced but did not remove the mismatch because the full `node:24-bookworm` image includes DejaVu Sans, while the local slim Debian image does not.
The full image therefore resolved the `system-ui` font fallback differently from the local environment.
After the visual suite passed, its Nx-managed local servers remained on their ports and blocked the next widget E2E suite from starting its own gateway on port `4300`.
The Debian job container also lacked the `ss` utility used by `npm run stop:local` to discover and stop listeners.

## Decision

- `ports:check` validates the committed port registry, widget inventory, development manifest, and project configuration without reading `.devcontainer/devcontainer.json`.
- `ports:sync-devcontainer` remains an optional local convenience for developers who use a devcontainer.
- CI workflows and automated checks must not require or invoke devcontainer-specific synchronization.
- Existing local port-forwarding guidance remains applicable when a developer chooses to use a devcontainer.
- Run deployment verification on the GitHub-hosted `ubuntu-24.04-arm` runner using the explicit `node:24-bookworm` container image.
- Install `iproute2` in the CI container so `npm run stop:local` can identify listening processes.
- After installing Playwright dependencies, remove `fonts-dejavu-core`, refresh fontconfig, and verify that the `system-ui` fallback is WenQuanYi Zen Hei, matching the local slim Debian environment.
- Run `npm run stop:local` between sequential Playwright suites so each suite starts with its required ports available.
- Keep the visual baseline and 1% screenshot difference threshold unchanged.
- This ADR supersedes only the devcontainer-validation requirement in [ADR 0008](./0008-local-widget-development-and-ports.md); its other local widget development decisions remain applicable.

## Alternatives considered

- **Commit the developer's devcontainer configuration and require CI to check it** - rejected because workflows must not depend on the user's local devcontainer configuration.
- **Keep `ubuntu-latest` and increase the screenshot difference threshold** - rejected because it weakens visual regression detection without resolving renderer drift.
- **Update the baseline to match the default x64 runner** - rejected because it would make local ARM64 visual tests disagree with the canonical screenshots.
- **Maintain separate x64 and ARM64 baseline sets** - rejected because a single declared test environment can preserve one shared baseline set.
- **Use the full Debian image without font normalization** - rejected because its DejaVu Sans installation changes the `system-ui` fallback and leaves the screenshot mismatch.
- **Run consecutive Playwright suites without cleaning their servers** - rejected because Playwright web servers from one suite can keep a port occupied for the next suite.
- **Read `.devcontainer/devcontainer.json` from CI to choose fonts or test settings** - rejected because workflow behavior must remain independent of developer-local configuration.

## Consequences

### Positive

- Port validation succeeds in clean checkouts without devcontainer files.
- CI validates shared workspace configuration rather than a developer-specific environment.
- Deployment visual tests use an explicit ARM64 Debian environment and the same generic font fallback as the local slim Debian environment.
- Visual regression checks retain their current threshold and screenshot baselines.
- Sequential E2E suites do not collide on shared local service ports.

### Negative

- `ports:check` no longer detects missing forwarded ports in local devcontainer configuration.
- Developers using a devcontainer must run the optional sync command when fixed browser-facing ports change.
- Deployment verification depends on GitHub-hosted ARM64 runner availability and removes DejaVu Sans from its test container.
- The CI container installs `iproute2` to support the repository's local-server cleanup command.

### Neutral

- The CI workflow can continue to run `npx nx run ports:check` without a workflow-specific bypass.
- The local synchronization command still requires a local `.devcontainer/devcontainer.json`.
- No CI workflow reads `.devcontainer/devcontainer.json`.

## References

- [ADR 0008: Local Widget Development and Ports](./0008-local-widget-development-and-ports.md)
- [ADR 0012: Manual Deployments and Deployment Tags](./0012-manual-deployments-and-tags.md)
- [Port Registry](../../tools/ports/docs/port-registry.md)
- [CI Workflow](../../.github/workflows/ci.yml)
- [Reusable Build and Deploy Workflow](../../.github/workflows/reusable-build-and-deploy.yml)
- [Playwright Configuration](../../playwright.config.ts)
- `tools/ports/check-ports.mjs`
