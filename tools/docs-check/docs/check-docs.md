# Documentation Checker

`tools/docs-check/check-docs.mjs` validates repository Markdown without network access.
It runs through `npm run docs:check` and `npx nx run docs:check`.
The Nx project is named `docs` even though its source path is `tools/docs-check`.

## Checks

- Every `docs/index.md` under the repository uses `Document`, `Summary` and `Read when` columns.
- Every document under the indexed docs folder appears exactly once in that index.
- Every local Markdown link in the repository-owned Markdown set resolves to an existing file.
- The root `docs/index.md` ADR rows match the files in `docs/adr`.
- Every manifest-bearing Nx project under `apps`, `libs` and `tools` has `README.md` and `docs/index.md`.
- Root, group and package docs indexes form one hierarchy with every non-root index listed exactly once in its nearest parent index.
- Group docs indexes have no README requirement; package and root READMEs link to their own `docs/index.md`.
- Root and group index rows use `## Groups` for child group indexes, `## Packages` for direct package indexes, and workspace-relative link text for child indexes.
- Repository Markdown does not contain em dash or en dash characters outside fenced code blocks.
- `Read when` entries are non-empty and end with a period.

## Behavior

- The root docs index lists top-level group indexes under `## Groups` and standalone package indexes under `## Packages`.
- Group docs indexes list group-level docs under `## Root`, child group indexes under `## Groups` and direct package indexes under `## Packages`.
- Package docs indexes may list only documents inside their own docs folder.
- A package index must not be duplicated in both the root index and a group index.
- Links inside fenced code blocks and inline code are ignored.

## Module layout

Modules are grouped into `checks/` for repository and rule checks, `rules/` for pure docs index rules and `support/` for parsing, filesystem discovery and test fixtures; `check-docs.mjs` stays at the package root as the CLI entry point and facade.

- `check-docs.mjs` is the CLI entry point and the `checkRepository` facade.
- `checks/check-repository.mjs` composes the Markdown link, dash-character, index, ADR, hierarchy and coverage checks.
- `support/markdown.mjs` parses code fences, tables and local links without filesystem access.
- `rules/index-table-rules.mjs` validates the Document, Summary and Read when table schema and row cells.
- `rules/index-placement-rules.mjs` validates docs index kinds, child sections, duplicate targets and missing or extra documents.
- `checks/index-check.mjs` orchestrates index table and placement rules for each docs index.
- `checks/adr-index-check.mjs`, `checks/docs-hierarchy-check.mjs`, `checks/coverage-checks.mjs` and `checks/text-checks.mjs` own the focused ADR, hierarchy, project coverage and dash-character checks.
- `support/workspace-files.mjs` walks workspace Markdown files and discovers docs indexes and sibling documents.
- `support/docs-check-test-helpers.mjs` writes temporary fixture workspaces and grouped package fixtures for the tests.

## Tests

`npm run test:tools` runs the documentation checker tests and focused module tests.
`npx nx run docs:test` executes the documentation checker tests.
`support/markdown.test.mjs`, `rules/index-table-rules.test.mjs` and `rules/index-placement-rules.test.mjs` cover the pure parsing and rule modules.
`checks/check-repository.test.mjs`, `checks/index-check.test.mjs`, `checks/adr-index-check.test.mjs`, `checks/docs-hierarchy-check.test.mjs`, `checks/coverage-checks.test.mjs` and `checks/text-checks.test.mjs` cover repository-level behavior for each check module, with shared fixtures in `support/docs-check-test-helpers.mjs`.
