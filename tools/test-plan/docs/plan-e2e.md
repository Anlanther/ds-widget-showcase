# E2E Plan Resolver

`tools/test-plan/plan-e2e.mjs` computes which Playwright suites and widget-local `e2e` targets a change requires.
The suite catalog is not stored in a separate file.
It is derived from `e2eSuites` entries in `configuration/projects/<project-id>.json`, `consumerSuites` entries in shared package records, widget inventory tags and widget `project.json` `e2e` targets.

## Commands

```sh
npm run test:e2e:plan
npm run test:e2e:affected
node tools/test-plan/plan-e2e.mjs --base origin/main --head HEAD --json
node tools/test-plan/plan-e2e.mjs --changed apps/widgets/core/data-display/grid-demo/src/index.ts
npx nx run test-plan:test
```

`--base` defaults to `origin/main` and compares against the merge base with `HEAD`.
`--changed` bypasses git for deterministic local checks.
`--full` selects every suite and widget-local target.
`--json` prints the machine-readable plan used by CI.
`--run` executes the selected suites and widget-local targets in order.
`--suite` filters the plan to named suite IDs or widget project names.

## Module layout

Runtime modules live under `src/`, tests under `tests/`, docs under `docs/`, while `plan-e2e.mjs` stays at the package root as the stable CLI entrypoint and `resolveE2ePlan` facade.

- `src/catalog.mjs` - validates the project registry and widget inventory, loads suites and widget `e2e` targets, builds the read model and formats plan suites and commands.
- `src/rules.mjs` - ordered path rule table; the first matching rule handles a changed path.
- `src/resolver.mjs` - applies the rule table to changed paths, assembles the plan and applies `--suite` filtering.
- `src/cli.mjs` - parses CLI arguments, reads git changed paths, prints the text summary and runs planned commands.
- `tests/` - rule, resolver, formatting, filter and CLI integration tests with read model fixtures.

Rules inspect plain data from the read model and record selections on the resolver selection without importing `node:fs` or spawning commands.
Rule order in `src/rules.mjs` defines precedence.
To add a path category, add one rule to the ordered table in `src/rules.mjs`.

## Change classification

| Changed path | Suites selected |
| --- | --- |
| `apps/widgets/<domain>/<group>/<widget>/**` | Owning project suites and that widget's local `e2e` target |
| `libs/<library>/**` | Owning tagged project suites |
| `libs/widget-kit/<family>/**` | Shared package `consumerSuites` |
| `configuration/widgets/<type>.json` | Owning widget project suites and the lifecycle spec |
| `configuration/releases/**`, `configuration/environments/**`, `configuration/host/**`, `configuration/launch-gates.json`, `configuration/measurements/**`, `tools/releases/**` | `release` tier suites |
| `tools/deploy/**` | `deployment`, `storybook` and `release` suites |
| `tools/local-backend/**`, `tools/local-widget-host/**`, `tools/local-dev/**`, `tools/shared/**`, `tools/date-service.mjs` | Full set (conservative runtime tooling) |
| `tools/docs-check/**`, `tools/ports/**`, `tools/projects/**`, `tools/test-plan/**`, `tools/widget-plugin/**`, `tools/check-tool-module-size.mjs`, root-level `tools/*.test.mjs` | No suites (tooling only) |
| `apps/showcase/src/app/shell/**`, `apps/showcase/src/app/features/workbench/**` | Shell suites (`shell`, `mobile`, `visual`, `catalog`, `interop`, `widget-lifecycle`); no widget targets |
| Host bootstrap and shared runtime (see `hostSharedRule` in `src/rules.mjs`) | All `impacted` and `visual` suites plus every widget-local target |
| `tests/pages/**`, `tests/fixtures/**`, `tests/models/**`, `tests/utils/**`, Playwright configs | Full set |
| `.github/workflows/**` | No suites (workflow only) |
| `configuration/projects/**`, `configuration/ports/**`, `configuration/domains/**`, federation manifest | Full set |
| A known spec path | Its own suite |
| Documentation only, including `configuration/**/docs/**` | No suites |
| Any other path | Full set |

## Key paths

- `tools/test-plan/plan-e2e.mjs` - stable CLI entrypoint and `resolveE2ePlan` facade.
- `tools/test-plan/src/` - catalog loading, path rules, resolution and filtering, CLI and git access.
- `tools/test-plan/tests/` - rule, resolver, formatting, filter and CLI tests plus read model fixtures.
- `tools/test-plan/project.json` - `plan` and `test` targets.

## Related docs

See [testing.md](../../../docs/testing.md) for the test layout and suite ownership rules.
See [domain-ownership.md](../../../configuration/docs/domain-ownership.md) for the project record schema.
See [validation.md](../../projects/docs/validation.md) for catalog validation in `projects:check`.
