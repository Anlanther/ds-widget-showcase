# Docs Index Format

This reference defines how `doc-manager` writes and repairs `docs/index.md`.
Read it only when you are creating or repairing an index; skip it when the index is current.

Every path here is relative to the docs directory unless stated otherwise.

## Summary rules

- Exactly one line per document, no line breaks.
- Roughly 10 to 25 words, stating what the document covers and who or what it is for.
- Start with a noun or gerund phrase, not "This document".
- Do not repeat the filename, and do not add a second sentence.
- Keep it neutral and factual; no opinions, TODOs or recommendations.
- Preserve acronyms and product names as written in the document.
- End with a period.
- For non-text files that cannot be read, derive the summary from the filename and surrounding docs.
  If the purpose is genuinely unclear, write an honest placeholder and flag it to the user.

## Read when rules

- Every document row needs a `Read when` entry after the summary.
- Write a short trigger phrase, roughly 5 to 15 words, describing the task or change that needs the document.
- Start with a verb such as Changing, Using, Wiring, Configuring or Reviewing.
- Do not repeat the filename or summary; name the concrete work that should open the document.
- End with a period.

## Index kinds

A docs index is one of three kinds:

- Root index: `docs/index.md` at the repository root.
  It lists root documents, ADR rows, workspace reference groups and top-level group indexes or standalone package indexes.
- Group index: `<group>/docs/index.md` in a non-project parent folder.
  It lists group documents under `## Root`, child group indexes under `## Groups` and direct package indexes under `## Packages`.
  Group folders have no README.
- Package index: `<package>/docs/index.md` in a directory with a project manifest.
  It lists only documents in its own docs folder.

## Structure

Root and group indexes use headings by target kind:

```md
# Documentation Index

Index of all documentation in this folder.
Keep this file up to date whenever documents are added, renamed, or removed.

## Root

| Document                   | Summary           | Read when                             |
| -------------------------- | ----------------- | ------------------------------------- |
| [example.md](./example.md) | One-line summary. | Changing the behavior described here. |

## Groups

| Document                                    | Summary                                   | Read when                                         |
| ------------------------------------------- | ----------------------------------------- | ------------------------------------------------- |
| [apps/docs/index.md](../apps/docs/index.md) | Entry point for app documentation groups. | Working across app packages or locating app docs. |

## Packages

| Document                                                      | Summary                                      | Read when                     |
| ------------------------------------------------------------- | -------------------------------------------- | ----------------------------- |
| [apps/showcase/docs/index.md](../apps/showcase/docs/index.md) | Entry point for showcase host documentation. | Working on the showcase host. |
```

Package indexes usually have only `## Root`:

```md
## Root

| Document                   | Summary           | Read when                             |
| -------------------------- | ----------------- | ------------------------------------- |
| [example.md](./example.md) | One-line summary. | Changing the behavior described here. |
```

## Rules

- One Markdown table row per included document or child docs index.
- Always include the `Document`, `Summary` and `Read when` columns.
- Link targets are relative paths from the index and must resolve to real files.
- For documents in the same docs folder, link text is the filename or relative path in that folder.
- For child docs indexes in a root or group index, link text is the child index's workspace-relative path and the row uses `## Groups` or `## Packages` by target kind.
- A package index lists only documents in its own docs folder.
- Every non-root docs index appears exactly once in its nearest parent docs index.
- Do not duplicate a package index row in both the root index and a group index.
- Do not link to the index itself.
- Keep alphabetical order within a group so the index is stable and produces clean diffs.
- Keep docs folders that contain only index files valid; group hubs can be index-only.
- If a docs folder has no documents yet, keep the header and add `_No documents yet._`.
- Do not require a README for a group docs index.
- Do not add columns such as owner, status or dates unless the user asks.
