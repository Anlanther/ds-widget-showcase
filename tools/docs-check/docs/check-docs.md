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

## Tests

`npm run test:tools` runs `tools/docs-check/check-docs.test.mjs` beside the local widget host, project registry and generator tests.
Run `npx nx run docs:test` to execute only the documentation checker tests.
