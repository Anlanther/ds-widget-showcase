---
name: readme-manager
description: Creates and edits project and monorepo package READMEs so each always contains a short summary, a one-line pointer to its nearest docs index when docs exist, and the commands to run it. Non-project group folders never receive READMEs; they use group docs indexes owned by doc-manager. Use when asked to write, edit, update, or improve a README.
---

# README Manager

This skill owns changes to a project's `README.md`.
A README answers exactly three questions, in this order:

1. What is this project? - a short summary.
2. Where are the docs? - a one-line pointer, only when docs exist.
3. How do I run it? - the smallest set of commands that gets the project running.

Keep it short: a few lines, one command block per task.
Docs folders and indexes belong to `doc-manager`; this skill owns the README and its docs pointer.
Every path is relative to the project root.

## Monorepos

- Treat a repo as a monorepo using the same signals as `doc-manager` (`../doc-manager/references/monorepo.md`): workspaces, `nx.json`, `turbo.json`, `lerna.json`, Cargo workspace, `go.work`, or `packages/`/`apps/`/`libs/`/`services/` directories with their own manifests such as `package.json`, `project.json`, `pyproject.toml`, `Cargo.toml`, or `go.mod`.
- Package roots are directories with their own manifest, for example `libs/design-system/ui/project.json` or `apps/showcase/project.json`.
  Nested packages never use the repo root README or root docs.
- Every manifest-bearing app, library or tool project has its own `README.md` and `docs/index.md`, including nested packages and even when the docs folder is empty.
- Non-project parent and group folders never get a `README.md`, even when they have a group `docs/index.md`.
  Group docs indexes belong to `doc-manager` and are discovered from the docs hierarchy.
- A package `README.md` documents that package and links only its own `./docs/index.md`.
  It never links root docs, a group docs index, another package's docs, or individual documents.
- When a package moves to a nested path, keep its `README.md` and `docs/index.md` together and leave its docs pointer intact; update `## Run` when generator flags such as `--project` or validation commands change.
- A root `README.md` documents the repo, links the root `./docs/index.md`, and notes that each app and library has its own `README.md` and `docs/` folder.
- A package `docs/index.md` exists even when empty; skip the package README docs section when it lists no documents.
- If a package README currently links root docs, replace those links with the package's `./docs/index.md`, or remove the docs section when that index is empty.
  If package-specific docs still live in root docs, run `doc-manager` to move them into the package `docs/` folder first.

## Step 1: Read the current state

1. Locate the repo root (`.git`, `README.md`, or primary manifest).
2. Determine the target README: the repo root README or, in a monorepo, a package README.
   A package root is the directory with its own manifest, for example `libs/design-system/ui/project.json`; nested packages never use the repo root README.
   Non-project group folders such as `apps/widgets/core` or `libs/design-system` are never README targets.
3. Read the existing `README.md` at the target root, preserving unrelated sections.
4. Read the target root's primary manifest and lockfiles to learn what the project or package is, what it runs, and which package manager it uses (`package.json`, `project.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `Makefile`, `docker-compose.yml`, lockfiles).
5. Skim the layout under the target root so the summary is accurate.
6. Locate the docs index for the target root using the `doc-manager` priority (`docs/`, `doc/`, `documentation/`).
   A package README points at that package's `docs/index.md`; a repo-root README points at the root `docs/index.md`.

Never invent facts, commands, or features; ask the user when a required detail cannot be verified.

## Step 2: Write the summary

One or two sentences directly under `# <Project name>`: what the project is and who it is for.
Use concrete wording from the manifest or existing description; do not repeat the title; keep an accurate existing summary.

## Step 3: Reference the docs (only when docs exist)

1. Ensure the target docs index is current by running `doc-manager` Steps 1-2; do not hand-write an index.
2. Link the nearest index for the target README:
    - Repo-root README: the root `docs/index.md`.
    - Package README in a monorepo: that package's `docs/index.md` (for example `libs/design-system/ui/README.md` links `./docs/index.md`).
      Do not link individual documents or root docs from a package README.
      Skip the docs section when the package's `docs/index.md` lists no documents.
      Keep exactly one `## Documentation` section with this shape:

    ```md
    ## Documentation

    See [docs/index.md](./docs/index.md) for the full list of documents and summaries.
    ```

3. In a monorepo root README, add one line noting that each app and library has its own `README.md` and `docs/` folder.
   Verify each app and library has both; use `doc-manager` to create missing `docs/index.md` files.
4. Place the section after the summary and before run instructions; update an existing docs section instead of duplicating it.

If no docs exist, skip this step and do not create a docs folder or section.

## Step 4: Write how to run the project

Add `## Run` with the minimum commands to start the project locally:

- Derive them from manifest scripts and the lockfile; do not mix package managers.
- Include only non-obvious prerequisites and one line to copy `.env.example` to `.env` when present.
- Use one fenced `sh` (or language-appropriate) block with install, run, and the one obvious test command if it exists.
- Leave optional or advanced commands to `docs/`.

## Step 5: Assemble and keep it short

Order: title, summary, docs pointer (if any), run instructions, preserved unrelated sections.
Remove content contradicting those parts and fold redundant quick-start text into `## Run`.
Do not add tables of contents, changelogs, or feature lists.
Use plain dashes and put each sentence on its own line.
Use `mermaid` code blocks for any diagrams instead of ASCII or text art.

## Step 6: Validate

1. Title and one-or-two-sentence summary directly under it.
2. One docs section links the target README's nearest `docs/index.md` (package index for a package README in a monorepo, root otherwise), and that file exists.
   Package READMEs never link root docs; a monorepo root README notes each app and library's own `README.md` and `docs/` folder.
3. No docs section or broken docs link when no docs exist.
4. `## Run` exists with commands matching the manifest and package manager.
5. Every claim is verifiable; relative links resolve; no em dashes; re-running produces no diff.
6. In a monorepo, every manifest-bearing library and app has a `README.md` and `docs/index.md`, package READMEs link only their own docs index, non-project group folders have no README, and the root README notes the per-package READMEs and docs folders.

## Step 7: Report

- The summary and its source.
- Whether a docs pointer was added and whether `doc-manager` ran.
- In a monorepo, the target README and docs index used (repo root or package) and whether the root note was added.
- The run commands documented.
- Sections preserved, tightened, or removed.
- Anything unverified needing user confirmation.
