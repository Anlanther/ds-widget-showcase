# Monorepo Rules

Read this when the repo declares multiple packages, and at the start of every task in a monorepo.

Treat a repo as a monorepo when it has workspaces in `package.json`, `pnpm-workspace.yaml`, `nx.json`, `turbo.json`, `lerna.json`, a Cargo workspace, `go.work`, or several app/lib directories (for example under `packages/`, `apps/`, `libs/`, `services/`) that each have their own manifest such as `package.json`, `project.json`, `pyproject.toml`, `Cargo.toml`, or `go.mod`.

Rules:

- The root `docs/` folder holds repo-specific documentation only: cross-package architecture, repo conventions, release process, shared tooling.
- Every manifest-bearing app, library or tool project gets its own `README.md` and `docs/` folder, created even when the docs index is empty, containing its own `docs/index.md`.
  Use the package's existing docs folder name when it already uses `doc/` or `documentation/`; otherwise create `docs/`.
- Documentation specific to one library or app goes in that package's `docs/` folder, never in the root or a group docs folder.
  For example, component docs for `libs/design-system/ui` belong in `libs/design-system/ui/docs/`.
- A non-project parent folder can have a group docs folder at `<group>/docs/index.md`, for example `libs/design-system/docs/index.md` or `apps/widgets/core/docs/index.md`.
  Group folders have no README, manifest or build target; their docs index is their only routing entry point.
- Create a group docs index only for a semantic group or a parent with two or more docs-bearing child groups or packages.
  Do not create group indexes for incidental folders such as a single utility directory.
- Group-level documentation goes in the group `docs/` folder.
  It is for conventions, architecture or workflows shared by multiple packages in that group.
- Find a package root by its own manifest, for example `libs/design-system/ui/project.json` or `apps/showcase/project.json`.
  Find a group root by a non-project parent folder whose children are package roots or child groups.
- Root `docs/index.md` links top-level group indexes under `## Groups` and standalone package indexes under `## Packages`.
  It does not duplicate package rows that already appear in a group index.
- A group `docs/index.md` links child group indexes under `## Groups` and direct child package indexes under `## Packages`.
  Group-level documents in that folder appear under `## Root`.
- Every non-root docs index appears exactly once in its nearest parent docs index.
  A package listed in a group index must not also be listed at the root.
- Root and group index rows for child docs indexes use the child index's workspace-relative path as link text.
- Each package index lists only documents in that package's docs folder, with a one-line summary and a `Read when` trigger for every document.
- Prefer depth over duplication: link to the nearest group or package index instead of repeating package documents at the root.
- Misplaced docs:
    - If package-specific documents sit in the root or a parent group `docs/` folder, move them into the correct package `docs/` folder.
    - Keep genuinely repo-wide documents at the root and genuinely shared group documents in the owning group `docs/` folder.
    - Update inbound links in moved docs, root docs, group docs, package docs and package READMEs.
    - Rebuild the affected package index, group index and root index.
    - Do not leave duplicate copies, duplicate index rows or broken links behind.
