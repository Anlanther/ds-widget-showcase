# Test Plan Key Paths

This document lists the key files, modules, tests, and docs for registry-driven E2E selection tooling.
Plan derivation, change classification, commands, and resolver behavior live in [plan-e2e.md](./plan-e2e.md).

## test-plan

`test-plan` is the registry-driven E2E selection tooling in `tools/test-plan`.
It derives the suite catalog from project records, shared package records, widget inventory and composition fixtures, resolves changed paths to suites and widget-local `e2e` targets, and emits commands for CI and local runs.
`npm run test:e2e:plan` prints the plan, `npm run test:e2e:affected` runs it, and `npx nx run test-plan:test` runs the resolver tests.
See [plan-e2e.md](./plan-e2e.md).

Key paths:

- `tools/test-plan/plan-e2e.mjs` - stable CLI entrypoint and `resolveE2ePlan` facade.
- `tools/test-plan/plan/plan-catalog.mjs`, `plan/plan-context.mjs`, `plan/plan-loader.mjs` and `plan/plan-resolver.mjs` - catalog and context loading plus ordered path rule resolution.
- `tools/test-plan/path-rules/` - one module per path category and the ordered registry in `path-rules/index.mjs`.
- `tools/test-plan/plan/plan-cli.mjs` and `plan/plan-filter.mjs`, plus `tools/test-plan/git/git-changed-paths.mjs` - CLI options and output, suite filtering and git changed paths.
- `tools/test-plan/plan-e2e.test.mjs`, `tools/test-plan/plan/plan-resolver.test.mjs`, `tools/test-plan/path-rules/*.test.mjs`, `tools/test-plan/plan/plan-catalog.test.mjs` and `tools/test-plan/plan/plan-filter.test.mjs`, with shared read model fixtures in `tools/test-plan/plan/plan-test-helpers.mjs` - integration, resolver precedence, path rule, plan formatting and filter tests.
- `tools/test-plan/project.json` - `plan` and `test` targets.
- `tools/test-plan/docs/plan-e2e.md` - change classification table, module layout, commands and related docs.
