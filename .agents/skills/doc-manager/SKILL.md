---
name: doc-manager
description: Creates, edits, indexes, and prunes project documentation. Maintains a docs folder whose index.md lists every document with a one-line summary, decides whether content belongs in an existing document, a split, or a new one, and removes documents that a change makes obsolete. Use when asked to write, add, update, split, delete, audit, or summarise project documentation, or to build or repair a docs index.
---

# Doc Manager

This skill owns the project docs folder, its index, and the documents inside it.
It never writes or edits a document without first checking what documentation already exists through the docs index.

The goal is a coherent, non-duplicated, current docs set rather than a pile of overlapping files.
Before every change, answer three questions honestly:

1. Does a document already cover this information?
2. If so, should this change go into that document, or has it grown broad enough that it should be split?
3. Does this change make any existing content wrong, redundant, or obsolete, such that a document should be updated or deleted?

README authorship belongs to the `readme-manager` skill.
This skill may repair links to docs in the README, but it does not write the README summary, run instructions, or docs pointer section.

Every path in this skill is relative to the project root you are working in, except files under `references/`, which live in this skill's own directory.

Follow the steps in order.
Do not skip Step 1.

---

## Step 1: Locate the project root, docs folder, and index

1. Identify the repo root (the directory containing `.git`, `README.md`, or the primary manifest such as `package.json`).
   If the repo is a monorepo with multiple documented packages, run this skill at the repo root and treat package-level `docs/` folders as nested documents (see `references/index-format.md`).
2. Find the docs directory using common variants in priority order: `docs/`, `doc/`, `documentation/`.
   - If one exists, use it and keep its name.
   - If none exists, create `docs/`.
3. Find the index inside it: `index.md`, then `INDEX.md`, then `README.md`.
   - If `index.md` exists, treat it as the index and preserve its structure where practical.
   - If only an uppercase `INDEX.md` exists, rename it to `index.md` and update every link to it, then treat it as the index.
   - If none exists, create `docs/index.md`.
4. Record the docs path and index path for the rest of the run.

Always name the index `index.md`, in lowercase.
Lowercase `index.md` is what MkDocs-based tools such as Backstage TechDocs and GitHub Pages treat as a folder's landing page, so the same docs folder works both as a plain repo and as a published docs site.
On case-insensitive filesystems a case-only rename needs two steps, for example `git mv INDEX.md index.md.tmp` then `git mv index.md.tmp index.md`.

Do not move or rename other documents unless the user explicitly asks.
The one exception is normalising an uppercase `INDEX.md` index to `index.md`.

## Step 2: Make the docs index trustworthy

The index is the catalogue this skill relies on.
Build it if it is missing, and repair it if it does not match the files on disk.

1. Enumerate files in the docs directory recursively.
   Include Markdown, text, PDFs, images, spreadsheets, diagrams, and config/reference files.
   Exclude the index itself, build and dependency noise (`.DS_Store`, `node_modules`, `dist`, `build`, `coverage`, `.git`), and hidden files unless they are intentional documentation (for example `.env.example`).
2. For each file, capture its path relative to the docs directory and write a one-line summary.
   Reuse an existing summary verbatim when the document is unchanged, and regenerate it when the document changed.
3. Write the index only if it is missing or out of date.
   Never invent documents, and never change a document's content while summarising it.

When you need to write or repair the index, read `references/index-format.md` first.
It defines the summary rules, the table and heading structure, ordering, grouping, empty-folder handling, how to preserve an existing valid index, and monorepo nesting.
Open it only when you are actually writing or regenerating the index or its summaries; skip it when the index is already current.

## Step 3: Consult the index before writing

This step is mandatory and always runs before any generation or edit.

1. Read the index in full.
   Treat it as the catalogue of what already exists.
2. For every document whose summary is plausibly related to the requested change, open and read the document itself.
   Do not decide placement from the summary alone.

If the index lists a document that does not exist on disk, or misses a document that does, repair it using Step 2 before proceeding.

## Step 4: Restate the request as documentation content

Write down, in one or two lines, what information the user actually wants recorded or changed.
Separate:

- The facts or instructions that must be captured.
- Who the expected reader is (end user, developer, operator, new contributor).
- Whether the request is a correction to existing content, an addition, or a brand new topic.

This framing drives the placement decision in Step 5 and prevents duplicating a doc that already says the same thing differently.

## Step 5: Decide where the information belongs

Evaluate the candidates found in Step 3 in priority order.
Stop at the first option that fits.

### Option A: Update an existing document

Choose this when a document already covers the topic and the new information naturally belongs in it.
Signs it fits:

- The document's stated scope already includes this topic.
- The new content extends, corrects, or clarifies existing sections rather than introducing a separate concern.
- Adding it keeps the document focused on a single clear purpose.

When updating, edit the relevant sections in place.
Do not append a disjointed "Update" or "Changelog" block at the end; integrate the information where a reader would look for it.
Remove or rewrite any now-wrong statements in the same document as part of the edit.

### Option B: Split an existing document into dedicated documents

Choose this when adding the information would make an existing document serve too many unrelated purposes.
Signs a split is warranted:

- The document already covers several distinct topics under one title.
- The new section is large enough to stand on its own and is about a different concern than the rest.
- A reader looking for one topic would have to wade through unrelated material.
- Different readers or audiences need different parts of it.

How to split:

1. Create new dedicated documents, each with a single clear purpose and a descriptive filename.
2. Move the relevant sections into the new documents, preserving their content and improving headings where needed.
3. Leave the original document focused on its remaining core topic, with a short pointer to the new documents where a reader would expect the moved content.
4. Do not duplicate content across the original and the new files; one topic lives in one place.

Prefer splitting over letting a single document grow into an unstructured catch-all, but do not split for its own sake when the content still reads as one coherent topic.

### Option C: Create a new document

Choose this when no existing document covers the topic and splitting an existing one would not be natural.
Signs a new document is correct:

- The topic is genuinely distinct from everything in the index.
- No existing document's scope reasonably includes it.
- It has a single clear purpose and a descriptive name.

Name the file for its content (for example `deployment.md`, `authentication.md`), not for the moment it was written (`notes.md`, `new.md`, `misc.md`).
Place it in the most relevant existing subdirectory of the docs folder, or at the docs root if there is no natural grouping.

### Option D: Delete documents that this change makes outdated

Deletion is part of managing docs, not an afterthought.
After choosing A, B, or C, re-check the existing set from Step 3:

- If a document is now fully superseded by the change, and nothing links to it as the source of truth, remove it.
- If a moved or merged document leaves an empty or redundant file behind, remove it.
- If a document describes behavior the change replaces, either update it (Option A) or delete it; never leave contradictory guidance in place.

Deletion rules:

- Never delete a document that still holds unique, correct information; update or merge it instead.
- Never delete a document the user did not implicitly or explicitly put in scope without confirming first.
  If deletion is clearly correct but the document is substantial or linked from elsewhere, ask for confirmation.
- Before deleting, check for inbound links from other docs and the README, and update those references so nothing points at a missing file.

## Step 6: Write or edit the content

Apply the chosen option.

Content rules:

- Match the existing tone, heading style, and formatting of the docs folder.
- Keep each document focused on its single purpose.
- Prefer concrete, accurate statements over filler; do not invent behavior, commands, or APIs that you have not verified in the repo.
- When editing, preserve unrelated content; do not rewrite sections the change does not touch.
- Update cross-references and links affected by splits, moves, or deletions.

## Step 7: Refresh the index and links

Documentation is not done until the index reflects reality.
After any creation, rename, split, or deletion:

1. Re-run Step 2 so the index matches the files now on disk.
2. Ensure every added document has a one-line summary and appears exactly once.
3. Ensure removed documents are gone from the index, and no index link points at a missing file.
4. Ensure every link in touched docs and in the index resolves to a real file.
5. Fix inbound links to moved or deleted documents, including links in the README, so nothing points at a missing file.
   Do not otherwise edit README content; the README summary, docs pointer, and run instructions belong to `readme-manager`.
6. If the README exists but does not link the docs index, note it in the report and suggest running `readme-manager`; do not add the section yourself.

## Step 8: Validate

Before finishing, verify:

1. The requested information is actually present and correct in the chosen document or documents.
2. No content is duplicated across documents; each topic has one home.
3. Any document you split or merged no longer contradicts or repeats the new docs.
4. Every non-excluded file under the docs folder appears exactly once in the index with a single-line summary.
5. Deleted documents are removed from the index and any inbound links.
6. Every link in touched docs and in the index resolves to a real file.
7. No index link points at the index itself or at a missing file.
8. No em dashes were introduced.
9. Re-running the skill on an unchanged repo produces no diff (idempotent).

## Step 9: Report to the user

Give a short summary that explains the decision, not just the diff:

- The docs path and index path used, and whether they were created or reused.
- What existed already (from the index) and which documents you read.
- The placement decision and why: updated an existing doc, split a doc, created a new doc, or deleted one.
- Any documents created, split, updated, or deleted, with paths.
- How many documents were indexed, and how many summaries were newly written versus reused.
- Any inbound links or index entries you fixed.
- Anything you deliberately did not delete and would like the user to confirm, such as a substantial doc that now looks redundant.
- Any documents whose purpose was unclear or that use placeholder summaries.
- If the README does not link the docs index, say so and suggest running `readme-manager`.
- Offer follow-ups only where useful, such as reviewing a new document or splitting another broad doc later.

---

## Decision quick reference

| Situation                                          | Action                                |
| -------------------------------------------------- | ------------------------------------- |
| Topic already covered, fits the doc's scope        | Update in place (Option A)            |
| Doc covers many concerns, new content is distinct  | Split into dedicated docs (Option B)  |
| Topic is new and unrelated to existing docs        | Create a new doc (Option C)           |
| Change makes a doc fully obsolete or redundant     | Delete it, fix links first (Option D) |
| Doc is partly obsolete but has unique correct info | Update or merge, do not delete        |
| No index exists yet                                | Build it with Step 2, then decide     |
| README lacks a docs pointer                        | Report it; `readme-manager` owns it   |
