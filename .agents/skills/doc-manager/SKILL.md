---
name: doc-manager
description: Creates, edits, indexes, and prunes project documentation. Maintains docs folders and their index.md files for projects and monorepo packages, decides whether content belongs in an existing document, a split, or a new one, and removes documents that a change makes obsolete. Use when asked to write, add, update, split, delete, audit, or summarise project documentation, or to build or repair a docs index.
---

# Doc Manager

This skill owns the project docs folder, its index, and the documents inside it.
Before writing anything, check what already exists through the docs index.

Ask three questions before every change:

1. Does a document already cover this information?
2. Should this change go into that document, or has it grown broad enough to split?
3. Does this change make any existing content wrong, redundant, or obsolete?

README authorship belongs to `readme-manager`; only repair dangling docs links in the README.
Every path is relative to the project root, except files under `references/`.

## Monorepos

Detect a monorepo at the start of every task using `references/monorepo.md` and follow it in addition to the steps below.
In a monorepo:

- Package-specific docs live in that package's `docs/` folder, for example `libs/design-system/ui/docs/index.md` or a nested widget at `apps/widgets/<domain>/<widget>/docs/index.md`.
  They never live in the root `docs/` folder.
- Root `docs/` holds only repo-wide content: cross-package architecture, repo conventions, release process, ownership records, and shared tooling.
- Every library and app has its own `docs/index.md`, even when it is empty.
- The root `docs/index.md` links each package `docs/index.md` under a `## Packages` group instead of listing package documents inline.
- Index new ownership, release, shared package and configuration documents from `docs/index.md` and keep moved package docs, including nested widget and domain service docs, linked from the root index; see `docs/domain-ownership.md` for the current ownership docs.
- When a widget or package moves to a nested path, update its package README docs pointer, docs index and every inbound link in the root index and workspace reference documents.
- If package-specific documents already sit in root `docs/`, move them into the correct package `docs/` folder, update inbound links, and refresh both indexes.
  This migration is part of the monorepo rule, not an unsolicited rename.

## Step 1: Locate target docs folder and index

1. Find the repo root (`.git`, `README.md`, or primary manifest).
2. Detect whether the repo is a monorepo using the signals in `references/monorepo.md`, and follow that file when it is.
3. Choose the docs folder for the content:
    - Repo-wide content (cross-package architecture, repo conventions, release process, shared tooling): the root docs folder.
    - Content specific to one library or app: that package's `<package>/docs/` folder (for example `libs/design-system/ui/docs/`), never root docs.
    - In a monorepo, locate a package root by its own manifest (for example `libs/design-system/ui/project.json`) so nested packages get their own docs folder.
4. Within the chosen docs root, find the docs directory in priority order: `docs/`, `doc/`, `documentation/`.
   Use the existing name, or create `docs/`.
5. Find the index inside it: `index.md`, then `INDEX.md`, then `README.md`.
   Rename an uppercase `INDEX.md` to lowercase `index.md` and update its links; create `docs/index.md` if none exists.
6. Record the docs path and index path for every docs folder you touch.

Always name the index `index.md` in lowercase; it is the landing page for MkDocs-style tools.
On case-insensitive filesystems rename in two steps (`git mv INDEX.md index.md.tmp` then `git mv index.md.tmp index.md`).
Do not move or rename other documents unless asked, except misplaced package-specific docs that must move into their package `docs/` folder under the Monorepos rules.

## Step 2: Make each index trustworthy

If any index is missing or does not match the files on disk, build or repair it.
Read `references/index-format.md` first when writing or regenerating an index; skip it when the index is current.

1. Enumerate files under each docs directory recursively, including non-Markdown assets.
   Exclude the index, hidden files unless intentional docs, and build/dependency noise.
2. Give each file a one-line summary and a short `Read when` trigger; reuse unchanged summaries verbatim.
   Never invent documents or alter content while summarising.
3. Write an index only when missing or out of date.
4. In a monorepo, keep the root index `## Packages` group linking every package `docs/index.md`, including empty ones.

## Step 3: Consult the index before writing

1. Read the index in full.
2. Open and read every document whose summary is plausibly related.
   Do not decide from summaries alone.

Repair a stale index with Step 2 first.

## Step 4: Restate the request as documentation content

In one or two lines, state the facts or instructions to capture, the reader, and whether this is a correction, addition, or new topic.

## Step 5: Choose placement

Pick the first option that fits. Full criteria and split/deletion procedures are in `references/placement.md`; read it only when placement is non-obvious.
In a monorepo, choose the package or root docs folder from Step 1 before applying an option.

- A: Update an existing document that already covers the topic.
- B: Split a document that has grown to serve unrelated purposes.
- C: Create a new document for a distinct topic, named for its content.
- D: Delete documents the change makes obsolete or redundant, after fixing inbound links.

## Step 6: Write or edit content

Match existing tone and formatting; keep one purpose per document; use only verified facts; preserve unrelated content; update affected cross-references.
Write architecture, flow, and dependency diagrams as `mermaid` code blocks, not ASCII or text art, and convert existing ASCII or text diagrams you encounter into Mermaid when editing the document.

## Step 7: Refresh index and links

1. Re-run Step 2 for every docs folder you touched, including the root index in a monorepo.
2. Ensure every included file appears once with a summary and `Read when` trigger, and removed files are gone.
3. Ensure every link in touched docs and indexes resolves.
4. Fix inbound links to moved or deleted docs, including README links, without rewriting other README content.
5. In a monorepo, ensure the root index links every package `docs/index.md` and no package-specific docs live at the root.
6. If the README lacks a docs pointer, note it and suggest `readme-manager`.

## Step 8: Validate

1. Requested information is present and correct.
2. No content is duplicated across documents.
3. Split or merged documents no longer contradict the new docs.
4. Every non-excluded file is indexed exactly once with a summary and `Read when` trigger; deleted files are removed from the index and inbound links.
5. All links resolve and none point at the index itself.
6. No em dashes were introduced.
7. Diagrams use `mermaid` code blocks rather than ASCII or text art.
8. Monorepo rules in `references/monorepo.md` hold: every library and app has `docs/index.md`, root `docs/` contains no package-specific docs, and the root index links every package index.
9. Re-running on an unchanged repo produces no diff.

## Step 9: Report

- Docs and index paths used for each touched docs folder (root and package), and whether they were created or reused.
- What existed and which documents you read.
- Placement decision and why; documents created, split, updated, or deleted, with paths.
- Indexed document count; summaries written versus reused.
- Inbound links or index entries fixed.
- Anything left for user confirmation, unclear purposes, or placeholder summaries.
- A missing README docs pointer, suggesting `readme-manager`.
