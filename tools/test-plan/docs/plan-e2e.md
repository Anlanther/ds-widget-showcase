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

## Change classification

| Changed path | Suites selected |
| ------------ | --------------- |
| `apps/widgets/<domain>/<group>/<widget>/**` | Owning project suites and that widget's local `e2e` target |
| `libs/<library>/**` | Owning tagged project suites |
| `libs/widget-kit/<family>/**` | Shared package `consumerSuites` |
| `configuration/apps/<workflow>/**` | Composition owner suites, every referenced widget project's suites, workflow specs, and the research workspace spec when pilot widgets are referenced |
| `configuration/widgets/<type>.json` | Owning widget project suites and the lifecycle spec |
| `configuration/releases/**`, `configuration/environments/**`, `configuration/host/**`, `tools/releases/**` | `release` tier suites |
| Host and shared runtime prefixes | All `impacted` and `visual` suites plus every widget-local target |
| `tests/pages/**`, `tests/fixtures/**`, `tests/models/**`, `tests/utils/**`, Playwright configs, workflows | Full set |
| `configuration/projects/**`, `configuration/ports/**`, `configuration/domains/**`, federation manifest | Full set |
| A known spec path | Its own suite |
| Documentation only | No suites |
| Any other path | Full set |

## Related docs

See [testing.md](../../../docs/testing.md) for the test layout and suite ownership rules.
See [domain-ownership.md](../../../configuration/docs/domain-ownership.md) for the project record schema.
See [validation.md](../../projects/docs/validation.md) for catalog validation in `projects:check`.
