---
name: doc-manager
description: Creates, edits, indexes, and prunes project, package and monorepo group documentation. Maintains docs folders and index.md files for the repo, packages and non-project group folders, decides whether content belongs in an existing document, a split, or a new one, and removes documents that a change makes obsolete. Use when asked to write, add, update, split, delete, audit, or summarise documentation, or to build or repair a docs index or group docs hub.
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

- Package-specific docs live in that package's `docs/` folder, for example `libs/design-system/ui/docs/index.md` or a nested widget at `apps/widgets/<domain>/<widget-group>/<widget>/docs/index.md`.
  They never live in the root `docs/` folder.
- Group-level docs live in a non-project parent folder's `docs/` folder, for example `libs/design-system/docs/` or `apps/widgets/core/docs/`.
  Group folders have no `README.md`; they own only a docs folder and `docs/index.md` hub when needed.
- Root `docs/` holds only repo-wide content: cross-package architecture, repo conventions, release process, ownership records and shared tooling.
- Every manifest-bearing app, library or tool project has its own `README.md` and `docs/index.md`, even when the docs index is empty.
- The root `docs/index.md` links top-level group indexes under `## Groups` and standalone package indexes under `## Packages`.
  It does not duplicate package rows that already appear in a group index.
- A group `docs/index.md` links child group indexes under `## Groups` and direct child package indexes under `## Packages`; group-level documents live under `## Root`.
- Create a group index only for a semantic group or a parent with two or more docs-bearing child groups or packages.
  Do not create indexes for incidental folders such as a single utility directory.
- Every docs index except the root appears exactly once in its nearest parent docs index.
  A package listed in a group index must not also be listed at the root.
- Root and group child index rows use the child index's workspace-relative path as link text.
- Index new ownership, release, shared package and configuration documents from the root or owning group docs index and keep moved package docs linked from the nearest group index; configuration record docs live under `configuration/docs/` with `configuration/docs/index.md` as their group index, including `configuration/docs/domain-ownership.md` for ownership docs.
- App-level documents for reviewed `configuration/apps/<slug>` seeds live at `configuration/docs/app-<slug>.md` and are indexed under an `## Apps` section in `configuration/docs/index.md`; keep their content current with `app-creator`.
- When a widget, package or group moves, update its package README docs pointer, docs index, nearest parent group index and root index only when a top-level group changes.
- If package-specific documents already sit in a parent docs folder, move them into the correct package `docs/` folder, update inbound links and refresh both indexes.
  This migration is part of the monorepo rule, not an unsolicited rename.

## Step 1: Locate target docs folder and index

1. Find the repo root (`.git`, `README.md`, or primary manifest).
2. Detect whether the repo is a monorepo using the signals in `references/monorepo.md`, and follow that file when it is.
3. Choose the docs folder for the content:
    - Repo-wide content (cross-package architecture, repo conventions, release process, shared tooling): the root docs folder.
    - Content specific to one library or app: that package's `<package>/docs/` folder (for example `libs/design-system/ui/docs/`), never root docs.
    - Content for a semantic group of packages, such as a widget domain, design system family or tool group: that group's `<group>/docs/` folder and group index, without creating a README there.
    - In a monorepo, locate a package root by its own manifest (for example `libs/design-system/ui/project.json`) and a group root by a non-project parent folder whose children are package roots or child groups.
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
4. In a monorepo, keep the root and group index tree current: root lists top-level groups or standalone packages, and each group lists its child groups and direct packages.
   Every child docs index appears exactly once in its nearest parent index.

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
5. In a monorepo, ensure every non-root docs index appears exactly once in its nearest parent index, no package index is duplicated between root and group, and no package-specific docs live at the root.
6. If a package README lacks a docs pointer, note it and suggest `readme-manager`.
   Group docs indexes have no README pointer and need no `readme-manager` action.

## Step 8: Validate

1. Requested information is present and correct.
2. No content is duplicated across documents.
3. Split or merged documents do not contradict the new docs.
4. Every non-excluded file is indexed exactly once with a summary and `Read when` trigger; deleted files are removed from the index and inbound links.
5. All links resolve and none point at the index itself.
6. No em dashes were introduced.
7. Diagrams use `mermaid` code blocks rather than ASCII or text art.
8. Monorepo rules in `references/monorepo.md` hold: every library and app has `README.md` and `docs/index.md`, group docs have no README, root `docs/` contains no package-specific docs, and every docs index appears once in its nearest parent index.
9. Re-running on an unchanged repo produces no diff.

## Step 9: Report

- Docs and index paths used for each touched docs folder (root, group and package), and whether they were created or reused.
- What existed and which documents you read.
- Placement decision and why; documents created, split, updated, or deleted, with paths.
- Indexed document count; summaries written versus reused.
- Parent index and inbound link updates, including group index additions or moves.
- Anything left for user confirmation, unclear purposes, or placeholder summaries.
- A missing package README docs pointer, suggesting `readme-manager`.
