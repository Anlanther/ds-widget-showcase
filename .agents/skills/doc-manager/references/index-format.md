# Docs Index Format

This reference defines how `doc-manager` writes and repairs `docs/index.md`.
Read it only when you are creating or repairing the index; skip it when the index is already current.

Every path here is relative to the docs directory unless stated otherwise.

## Summary rules

- Exactly one line per document, no line breaks.
- Roughly 10-25 words, stating what the document covers and who or what it is for.
- Start with a noun or gerund phrase, not "This document".
- Do not repeat the filename, and do not add a second sentence.
- Keep it neutral and factual; no opinions, TODOs, or recommendations.
- Preserve acronyms and product names as written in the document.
- End with a period.
- For non-text files that cannot be read, derive the summary from the filename and surrounding docs.
  If the purpose is genuinely unclear, write an honest placeholder such as "Image asset used in ...; purpose not documented." and flag it to the user at the end.

## Read when rules

- Every document row needs a `Read when` entry after the summary.
- Write a short trigger phrase, roughly 5-15 words, describing the task or change that needs the document.
- Start with a verb such as Changing, Using, Wiring, Configuring, or Reviewing.
- Do not repeat the filename or summary; name the concrete work that should open the document.
- End with a period.

## Structure

```md
# Documentation Index

Index of all documentation in this folder.
Keep this file up to date whenever documents are added, renamed, or removed.

## Root

| Document                     | Summary                           | Read when                                        |
| ---------------------------- | --------------------------------- | ------------------------------------------------ |
| [filename.md](./filename.md) | One-line summary of the document. | Changing the behavior described in the document. |

## <Subdirectory name, e.g. architecture>

| Document                                  | Summary                           | Read when                                        |
| ----------------------------------------- | --------------------------------- | ------------------------------------------------ |
| [overview.md](./architecture/overview.md) | One-line summary of the document. | Reviewing or changing the architecture overview. |
```

## Rules

- One Markdown table row per included file.
- The link is a relative path from the index and must resolve to the real file.
- Link text is the file's path relative to the docs directory, or just the filename for root-level files.
- Group rows under `## ` headings: a `Root` group for root-level files (omit it if there are none), then one group per subdirectory using the directory name.
- Keep alphabetical order within a group so the index is stable and produces clean diffs.
- Do not link to the index itself.
- Always include the `Document`, `Summary`, and `Read when` columns; do not add other columns such as owner, status, or dates unless the user asks.
- If the docs folder is empty, keep the header and add a single line: `_No documents yet._` (still create the folder and index).

## Preserve an existing valid index

If an existing index uses a materially different but valid structure, keep it and only fill in missing or changed entries.
Never drop entries for documents that still exist.
If a valid table lacks the `Read when` column, add it while preserving the existing rows and summaries.

## Monorepos with per-package docs

In a monorepo, the root `docs/index.md` lists repo-level documents in `## Root`, then adds a `## Packages` group that links each package's `docs/index.md` instead of duplicating its files.

- Use the package's repo-relative `docs/index.md` path as link text and a relative link that resolves from the root index, for example `[libs/design-system/ui/docs/index.md](../../libs/design-system/ui/docs/index.md)`.
- Create `docs/index.md` for every library and app, including empty ones containing `_No documents yet._`.
- Link every package index from the root index, including empty ones.
- List only the package index row, not the package's individual documents; the nested index is their home.
- Keep package index rows in `## Packages`, separate from `## Root`.
- Give every package row a `Read when` entry describing when to work in that package.
