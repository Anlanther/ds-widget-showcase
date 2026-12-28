# Docs Check Key Paths

This document lists the key files, modules, tests, and docs for the documentation checker.
Checker rules, behavior, commands, and module layout live in [check-docs.md](./check-docs.md).

## docs-check

`docs` is the documentation integrity tooling in `tools/docs-check`; its docs live at `tools/docs-check/docs/index.md`, while `tools/docs/index.md` is the tooling group docs hub.
It validates docs index hierarchies, local Markdown links, ADR index rows, package README pointers, project docs coverage and Markdown dash style through `npm run docs:check` and `npx nx run docs:check`.

Key paths:

- `tools/docs-check/check-docs.mjs` - dependency-free documentation checker CLI and `checkRepository` facade using file and line diagnostics.
- `tools/docs-check/checks/check-repository.mjs`, `checks/index-check.mjs`, `checks/adr-index-check.mjs`, `checks/docs-hierarchy-check.mjs`, `checks/coverage-checks.mjs` and `checks/text-checks.mjs` - focused check composition, index orchestration and repository checks.
- `tools/docs-check/rules/index-table-rules.mjs` and `rules/index-placement-rules.mjs`, plus `tools/docs-check/support/markdown.mjs` and `support/workspace-files.mjs` - pure index rule validation, Markdown parsing and filesystem discovery modules.
- `tools/docs-check/checks/check-repository.test.mjs`, `index-check.test.mjs`, `adr-index-check.test.mjs`, `docs-hierarchy-check.test.mjs`, `coverage-checks.test.mjs` and `text-checks.test.mjs`, with shared fixtures in `tools/docs-check/support/docs-check-test-helpers.mjs`, plus focused `tools/docs-check/support/markdown.test.mjs`, `tools/docs-check/rules/index-table-rules.test.mjs` and `tools/docs-check/rules/index-placement-rules.test.mjs` - repository tests for each check module and pure rule tests for index hierarchies, group hubs, links, duplicates, ADR rows, README pointers, coverage and dash detection.
- `tools/docs-check/project.json` - `check` and `test` targets under the `docs` Nx project name.
- `tools/docs-check/docs/check-docs.md` - validation rules, behavior and commands.
- `tools/docs/index.md` - tooling group docs hub linking every tooling package docs index.
