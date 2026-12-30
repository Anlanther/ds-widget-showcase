# E2E Plan Resolver

`tools/test-plan/plan-e2e.mjs` computes which Playwright suites and widget-local `e2e` targets a change requires.
The suite catalog is not stored in a separate file.
It is derived from `e2eSuites` entries in `configuration/projects/<project-id>.json`, `consumerSuites` entries in shared package records, `configuration/apps/*/composition.json`, widget inventory tags and widget `project.json` `e2e` targets.

## Commands

```sh
npm run test:e2e:plan
npm run test:e2e:affected
node tools/test-plan/plan-e2e.mjs --base origin/main --head HEAD --json
node tools/test-plan/plan-e2e.mjs --changed apps/widgets/core/data-display/core-grid/src/index.ts
npx nx run test-plan:test
```

`--base` defaults to `origin/main` and compares against the merge base with `HEAD`.
`--changed` bypasses git for deterministic local checks.
`--full` selects every suite and widget-local target.
`--json` prints the machine-readable plan used by CI.
`--run` executes the selected suites and widget-local targets in order.

## Module layout

Plan modules live under `plan/`, path rules under `path-rules/` and git access in `git/`, while `plan-e2e.mjs` stays at the package root as the stable CLI entrypoint and `resolveE2ePlan` facade.
It composes focused modules that keep filesystem reads at the edges and path classification in pure rules:

- `plan/plan-catalog.mjs` - loads registered `e2eSuites` and widget `e2e` targets and formats plan suites and commands.
- `plan/plan-context.mjs` - builds lookup maps from the project registry and widget inventory and loads app compositions.
- `plan/plan-loader.mjs` - validates the registry and inventory and assembles the read model passed to the resolver.
- `plan/plan-resolver.mjs` - applies the ordered path rules to changed paths and assembles the plan.
- `plan/plan-filter.mjs` - applies explicit `--suite` filtering.
- `plan/plan-cli.mjs` - declares and parses CLI arguments, prints the text summary and runs planned commands.
- `git/git-changed-paths.mjs` - reads changed paths from git for the default `--base` range.
- `path-rules/index.mjs` - ordered rule registry. Each path category is one module: `path-rules/docs-rule.mjs`, `path-rules/test-infrastructure-rule.mjs`, `path-rules/global-config-rule.mjs`, `path-rules/direct-spec-rule.mjs`, `path-rules/tooling-rule.mjs`, `path-rules/shell-rule.mjs`, `path-rules/host-shared-rule.mjs`, `path-rules/release-rule.mjs`, `path-rules/composition-rule.mjs`, `path-rules/lifecycle-rule.mjs`, `path-rules/widget-rule.mjs`, `path-rules/library-rule.mjs` and `path-rules/fallback-rule.mjs`.
- `path-rules/*.test.mjs` - one test file per path rule module, sharing read model fixtures from `plan/plan-test-helpers.mjs`; `plan/plan-resolver.test.mjs` covers full runs, empty change sets and rule precedence.

Rules inspect plain data from the read model and record selections on the resolver selection without importing `node:fs` or spawning commands.
The first matching rule handles a changed path, so rule order in `path-rules/index.mjs` defines precedence.
To add a path category, add one module under `path-rules/` and register it in `path-rules/index.mjs`.

## Change classification

| Changed path                                                                                                                                                                    | Suites selected                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/widgets/<domain>/<group>/<widget>/**`                                                                                                                                     | Owning project suites and that widget's local `e2e` target                                                                                            |
| `libs/<library>/**`                                                                                                                                                             | Owning tagged project suites                                                                                                                          |
| `libs/widget-kit/<family>/**`                                                                                                                                                   | Shared package `consumerSuites`                                                                                                                       |
| `configuration/apps/<workflow>/**`                                                                                                                                              | Composition owner suites, every referenced widget project's suites, workflow specs, and the research workspace spec when pilot widgets are referenced |
| `configuration/widgets/<type>.json`                                                                                                                                             | Owning widget project suites and the lifecycle spec                                                                                                   |
| `configuration/releases/**`, `configuration/environments/**`, `configuration/host/**`, `tools/releases/**`                                                                      | `release` tier suites                                                                                                                                 |
| `tools/deploy/**`                                                                                                                                                               | `deployment`, `storybook` and `release` suites                                                                                                        |
| `tools/local-backend/**`, `tools/local-widget-host/**`, `tools/local-dev/**`, `tools/shared/**`, `tools/date-service.mjs`                                                       | Full set (conservative runtime tooling)                                                                                                               |
| `tools/docs-check/**`, `tools/ports/**`, `tools/projects/**`, `tools/test-plan/**`, `tools/widget-plugin/**`, `tools/check-tool-module-size.mjs`, root-level `tools/*.test.mjs` | No suites (tooling only)                                                                                                                              |
| `apps/showcase/src/app/shell/**`, `apps/showcase/src/app/features/workbench/**`                                                                                                 | Shell suites (`shell`, `mobile`, `visual`, `catalog`, `interop`, `widget-lifecycle`); no widget targets                                               |
| Host bootstrap and shared runtime (see `hostSharedRule`)                                                                                                                        | All `impacted` and `visual` suites plus every widget-local target                                                                                     |
| `tests/pages/**`, `tests/fixtures/**`, `tests/models/**`, `tests/utils/**`, Playwright configs                                                                                  | Full set                                                                                                                                              |
| `.github/workflows/**`                                                                                                                                                          | No suites (workflow only, configured in `path-exclusions.mjs`; use a `run-all-e2e` label or manual dispatch to exercise CI changes)                   |
| `configuration/projects/**`, `configuration/ports/**`, `configuration/domains/**`, federation manifest                                                                          | Full set                                                                                                                                              |
| A known spec path                                                                                                                                                               | Its own suite                                                                                                                                         |
| Documentation only, including `configuration/**/*.md`                                                                                                                           | No suites                                                                                                                                             |
| Any other path                                                                                                                                                                  | Full set                                                                                                                                              |

## Related docs

See [testing.md](../../../docs/testing.md) for the test layout and suite ownership rules.
See [domain-ownership.md](../../../configuration/docs/domain-ownership.md) for the project record schema.
See [validation.md](../../projects/docs/validation.md) for catalog validation in `projects:check`.
