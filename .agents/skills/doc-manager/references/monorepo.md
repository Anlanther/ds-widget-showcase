# Monorepo Rules

Read this when the repo declares multiple packages, and at the start of every task in a monorepo.

Treat a repo as a monorepo when it has workspaces in `package.json`, `pnpm-workspace.yaml`, `nx.json`, `turbo.json`, `lerna.json`, a Cargo workspace, `go.work`, or several app/lib directories (for example under `packages/`, `apps/`, `libs/`, `services/`) that each have their own manifest such as `package.json`, `project.json`, `pyproject.toml`, `Cargo.toml`, or `go.mod`.

Rules:

- The root `docs/` folder holds repo-specific documentation only: cross-package architecture, repo conventions, release process, shared tooling.
- Every library and app gets its own `docs/` folder, created even when it starts empty, containing its own `docs/index.md` named by the same rules as the root index.
  Use the package's existing docs folder name when it already uses `doc/` or `documentation/`; otherwise create `docs/`.
- Documentation specific to one library or app goes in that package's `docs/` folder, never in the root `docs/`.
  For example, component docs for `libs/design-system/ui` belong in `libs/design-system/ui/docs/`.
- Find a package root by its own manifest, for example `libs/design-system/ui/project.json` or `apps/showcase/project.json`.
  Nested packages get their own docs folder and never share the root docs folder.
- The root index links to each package's `docs/index.md` instead of listing package-level documents inline (see `index-format.md`).
  Link every package index from the root index, including empty ones.
- Each package index lists only documents in that package's docs folder, with a one-line summary and a `Read when` trigger for every document.
- Prefer depth over duplication: link to the nested index when one exists instead of repeating package documents at the root.
- Misplaced package docs:
  - If package-specific documents already sit in the root `docs/` folder, move them into the correct package `docs/` folder.
  - Keep genuinely repo-wide documents at the root.
  - Update inbound links in moved docs, root docs, package docs, and package READMEs.
  - Rebuild the affected package index and the root index with the package entry.
  - Do not leave duplicate copies or broken links behind.
