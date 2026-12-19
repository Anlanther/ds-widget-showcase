---
name: adr-creator
description: Creates Architecture Decision Records from a conversation outcome, implementation, or debate. Captures context, the chosen decision, rejected alternatives, consequences, and references, then numbers and indexes the record. Use at the end of a conversation or task when asked to record a decision, write an ADR, document a design choice or debate, or explicitly invoke adr-creator.
---

# ADR Creator

This skill owns authoring an Architecture Decision Record from the current conversation and task outcome.
It preserves the final choice together with the alternatives and reasoning debated along the way.
Every path is relative to the project root, except files under `templates/`.

## Inputs and output

- Input: the current conversation, task outcome, working tree changes, and any decision summary the user provides.
- Output: one or more numbered ADR files with scope and decision details, updated ADR index entries, and root docs index links when present.

Implementation docs remain owned by `doc-manager`; this skill only writes decision records and updates the ADR indexes.
When the repository already defines ADR conventions, follow them over the defaults here.

## Step 1: Inventory existing ADR setup and repository rules

1. Find the repo root using `.git`, `README.md`, or the primary manifest.
2. Read repository instructions such as `AGENTS.md`, `.github/copilot-instructions.md`, and contributing docs for writing and documentation rules.
3. Locate the ADR folder in priority order: an existing `docs/adr/`, a path named in `AGENTS.md`, then the default `docs/adr/`.
4. If the ADR folder exists, read existing ADR titles and summaries and any ADR group in `docs/index.md`.
   Reuse the existing numbering, status values, and section format.
5. If no ADR setup exists, plan to create `docs/adr/` and use `templates/adr-template.md` from this skill as the default format.
6. Note repository formatting rules such as sentence-per-line formatting and dash style.

## Step 2: Extract the decision from the conversation

1. Use the current conversation as the primary source, including user constraints, assistant reasoning, tool results, code changes, and the final outcome.
   If invoked later without conversation context, inspect recent commits, the working tree diff, and changed files, then ask the user to confirm missing rationale.
2. Identify the significant architectural or technical decision or decisions.
   A decision qualifies when it changes architecture, boundaries, ownership, tooling, workflow, a public API, dependency direction, state model, or a repeated convention.
   Do not create an ADR for routine fixes, small refactors, or local implementation details with no alternative worth recording.
3. For each decision, extract:
   - Title: a short descriptive or imperative phrase.
   - Status: `Proposed` while pending review or unaccepted, otherwise `Accepted`; use `Superseded` or `Deprecated` only when replacing an old record.
   - Date: the current date in `YYYY-MM-DD`.
   - Scope: the areas impacted by the decision, using broad domain, package, or system names. Prefer a general scope such as `widget` over listing every widget name when most of them are affected.
   - Context: the problem, constraints, forces, and debate, including open questions.
   - Decision: the chosen approach and the concrete rules that follow from it.
   - Alternatives considered: every option debated or clearly implied, and why each was rejected or deferred.
   - Consequences: positive, negative, and neutral impacts, migrations, docs, and follow-up work.
   - References: related ADRs, docs, skills, source files, and the task or thread.
4. Never invent a debate, alternative, or rationale that did not occur.
   If key context is missing and cannot be verified, ask one focused question before writing.
5. If multiple independent decisions emerged, propose one ADR per decision and confirm the grouping when it is ambiguous.
6. If no significant decision exists, report that no ADR was created and why.

## Step 3: Check duplication and supersession

1. Compare the new decision against existing ADR titles and summaries.
2. If an existing ADR already records the same decision, do not create a duplicate.
   Update it only when the user asks for an edit; otherwise report the existing record and stop.
3. If the new decision replaces an existing one, mark the old ADR `Superseded`, link it to the new record, and reference the old ADR from the new one.
   Never rewrite historical decisions; supersede them.
4. If the decision extends an existing one without reversing it, create a new record and cross-link the records when useful.

## Step 4: Write the ADR

1. Choose the next sequence number from existing ADR files and never reuse or renumber a record.
2. Name the file `NNNN-short-kebab-case-title.md` with four-digit zero padding.
3. Use the repository ADR template when one exists.
   Otherwise use `templates/adr-template.md` from this skill directly and do not copy it into the repository.
4. Fill every required section with concise, factual statements grounded in the conversation and repository.
   Include a `Scope` section listing the impacted areas with broad domain, package, or system names.
   Prefer one general scope name such as `widget` over enumerating individual names when most of them are affected.
   Record rejected alternatives and debate context, not only the final choice.
5. Follow repository Markdown conventions, including one full sentence per line when requested, plain dashes, and no em dashes.
6. Keep links relative to the ADR file and verify each target exists.

## Step 5: Update indexes when they exist

1. When the root `docs/index.md` exists and indexes ADRs, add or update its ADR group using links relative to the root index.
   If it already references the ADR folder without an ADR group, follow the existing structure instead of restructuring the index.
2. If the ADR folder already has an index or record table, add or update the record's row with a one-line factual summary.
   Do not create a separate ADR README or template file; this skill owns the format.
3. If an old ADR was superseded, update its status line and replacement link.
4. Preserve unrelated documentation content and avoid duplicating package-specific docs.

## Step 6: Validate

1. The file name and title use the next unused number and match the decision.
2. Required sections match the repository template or the skill template and status is valid.
3. The record captures the actual decision, rejected alternatives, debate context, consequences, and a broad scope without needless enumeration.
4. All new, updated, and superseded links resolve.
5. The ADR appears exactly once in each relevant index that exists.
6. No duplicate ADR was created for an existing decision.
7. No em dashes were introduced and repository line-formatting rules hold.
8. Re-running the skill on the same conversation produces no new diff.

## Step 7: Report

- The ADR path, number, title, and status created.
- The indexes or ADR files updated.
- The affected scope and rejected alternatives captured and any record superseded.
- Any assumptions, missing context, or decisions the user should confirm.
