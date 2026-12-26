# ADR 0035: Playwright Suite Organization and Ownership-Driven CI Selection

## Status

Accepted

## Date

2026-12-26

## Scope

- `tests`
- `configuration/projects`
- `tools/test-plan`
- `ci`

## Context

Root Playwright specs were flat under `tests/` while deployment, release, storybook and visual suites already used subfolders.
The setup-e2e-tests skill described page objects and component page objects, but most flows and helpers lived inline in specs, duplicated across files, and some specs repeated assertions owned by another suite.
CI ran the entire root suite and two widget-local e2e targets on every push to every branch, ignoring ownership records, compositions and shared packages.

Project records, ownership tags, widget inventory, composition fixtures and shared package records already describe who owns what.
The platform separates the host, widget remotes, compositions and releases, and ownership tags classify artefacts without creating permission boundaries.

## Decision

### Concern-grouped test layout

- Group root specs under concern folders: `shell/`, `catalog/`, `compositions/`, `interop/`, `widgets/`, `examples/`, `visual/`, `release/`, `deployment/` and `storybook/`.
- Keep shared support in `tests/fixtures`, `tests/models`, `tests/pages`, `tests/pages/components` and `tests/utils`.
- Move flows, locators, assertions and layout probes into page objects and component page objects; keep specs focused on user flows.
- Keep one shared backend reset script at `tests/utils/reset-state.mjs` with the state file passed by the caller.
- Keep one spec per feature and remove assertions duplicated by the owning spec, such as widget-state pruning that belongs to core grid.

### Project records as the suite catalog

- Replace string `integrationSuites` with structured `e2eSuites` entries containing `suiteId`, `specs`, `config`, `tier` and optional `integration`.
- Add `consumerSuites` to shared package records for end-to-end consumer validation and keep `consumerValidation` for build and other validation commands.
- Derive the full suite catalog, ownership and tiers from project records, shared package records, widget inventory and widget `project.json` `e2e` targets instead of adding a separate catalog file.
- Validate that every root spec belongs to a suite, that shared suite descriptors match, that consumer suites are owned by supported consumers and that release evidence includes every `integration` suite.

### Ownership-driven dynamic CI selection

- Resolve changed paths to suites and widget-local targets with `tools/test-plan/plan-e2e.mjs`, using project records, ownership tags, widget inventory and composition fixtures.
- Run static checks always, resolve affected suites on pull requests and protected-branch pushes, and fan out a matrix with one suite per runner and per-suite backend state files.
- Run visual suites for visual-tier changes, host and shared runtime changes, protected-branch pushes and the nightly schedule.
- Run release suites for release configuration changes, the nightly schedule and manual dispatch; run deployment and Storybook suites on the nightly schedule and manual dispatch.
- Select the full set on host or shared runtime changes, shared test infrastructure changes, global identity or inventory changes, unknown paths and explicit full runs.
- Support `run-all-e2e`, `skip-e2e`, `workflow_dispatch` suite selection and local `npm run test:e2e:plan` and `npm run test:e2e:affected` commands.
- Fail closed: any path the resolver cannot classify selects the full set.

## Consequences

- Typical pull requests run only the suites owned by changed projects and their declared consumers, while workflow and composition changes pull in every referenced widget project.
- The project registry becomes the single reviewed place where suite ownership and tiers live; moves and new specs require updating the owning record.
- CI matrix entries each start their own servers and use `tmp/playwright-<suiteId>/state.json`, so state and ports do not collide across jobs.
- The nightly full run catches resolver gaps; the static catalog check prevents unassigned specs.
- Release evidence now refers to `integration: true` suites, and consumer validation separates build commands from consumer E2E suites.

## Alternatives considered

- Keep a single always-on E2E job: rejected because it ignores ownership and composition impact and made every branch pay the full cost.
- Add a separate `configuration/test-suites.json` catalog: rejected because it duplicates ownership data already carried by project records and requires a second source of truth to keep in sync.
- Trigger suites from CODEOWNERS paths in the workflow: rejected because CODEOWNERS expresses review ownership, not runtime impact through compositions, shared packages and release pointers.
- Run only changed specs: rejected because widget, shared library and composition changes need suite-level regression coverage across host, widget and API boundaries.

## References

- [Project registry](../../configuration/docs/domain-ownership.md)
- [Testing conventions](../testing.md)
- [E2E plan resolver](../../tools/test-plan/docs/plan-e2e.md)
- [Platform architecture](../platform-architecture.md)
- [ADR 0007](./0007-widget-remote-structure-generator-and-tests.md)
- [ADR 0022](./0022-project-registry-ownership-tags-and-codeowners.md)
- [CI workflow](../../.github/workflows/ci.yml)
