---
name: agent-efficiency-audit
description: Audits and repairs a project's agent setup after running `dotfiles agent` so context routing, documentation indexes, ADR access, skill usage, and terminal efficiency conventions are applied correctly. Use after `dotfiles agent`, when onboarding a repository to the agent workflow, or when checking why agents miss docs, ADRs, skills, or waste context.
---

# Agent Efficiency Audit

This skill owns the post-sync audit of a project's agent configuration and documentation routing.
Its goal is to make the rules in `AGENTS.md` executable and discoverable in the project without rewriting project-specific guidance.
Re-run it after adding nested widget or shared package documentation, ADRs, instructions or skill changes so index routing, ownership docs and skill discovery still reach the new paths.

## Inputs and boundaries

- Input: the current repository after running `dotfiles agent`, including `AGENTS.md`, `.github/instructions/`, and `.agents/skills/`.
- Output: an audit report plus minimal repairs to agent guidance, docs indexes, ADR routing, skill references, and devcontainer search tooling.
- Delegate docs and index edits to `doc-manager`, README edits to `readme-manager`, and ADR creation or supersession to `adr-creator`.
- Do not edit application source code, architecture, or tests.
- Do not recreate dotfiles templates by hand; if synced files are missing, report the exact missing paths and tell the user to rerun `dotfiles agent`.

## 1. Inventory the project

1. Read `AGENTS.md`, root `README.md`, root `docs/index.md` if present, `.github/copilot-instructions.md`, and the frontmatter of every `.agents/skills/*/SKILL.md`.
2. List `.github/instructions/`, `.agents/skills/`, package `README.md` files, package `docs/index.md` files, and any `docs/adr/` directory.
3. Detect whether the repo is a monorepo using `package.json` workspaces, `nx.json`, `turbo.json`, `lerna.json`, `Cargo.toml`, `go.work`, or `apps/` and `libs/` package manifests.
4. Inspect `.devcontainer/Dockerfile` and `.devcontainer/devcontainer.json` when present.
5. Use `read_file`, `list_directory`, `find_path`, and `grep`; skip `node_modules`, `dist`, `.nx`, and build output.

## 2. Verify the synced agent surface

- `AGENTS.md` exists at the repo root and `.github/copilot-instructions.md` points to it when present.
- `.github/instructions/` contains the matching project instruction files, for example `angular-instructions.md` for Angular and `nx-instructions.md` for Nx, and `AGENTS.md` names when to read them.
- Every directory under `.agents/skills/` contains `SKILL.md` with valid frontmatter, and `name` matches the directory name.
- `.github/skills` resolves to `../.agents/skills` when Copilot skill discovery is expected.
- Report missing synced files instead of fabricating them.

## 3. Verify context routing in AGENTS.md

Check that `AGENTS.md` requires all of the following.
Add any missing rule under the matching section using the existing tone; preserve project-specific rules.

- Package work reads package `README.md`, then package `docs/index.md`, then only docs whose `Read when` entry matches.
- Cross-package or group-level work reads the root `README.md`, root `docs/index.md`, then the nearest group `docs/index.md` and matching docs.
- Group docs discovery does not assume a README in non-project parent folders.
- Matching `.github/instructions/` files are read before editing the matching technology or configuration.
- Matching skills are loaded with the `skill` tool before editing; skill `references/` are read only when their `Read when` table says so; `.agents/skills/*/SKILL.md` is not read directly when the skill tool is available.
- `doc-manager` is loaded before docs or index changes and `readme-manager` before README changes; the nearest `docs/index.md` is updated when documents change.
- ADR rules exist: check `## ADR` in `docs/index.md` before architecture, state-ownership, or tooling questions and significant decisions; treat `Accepted` ADRs as constraints; read matching context before answering no-edit questions; record or supersede decisions with `adr-creator`.
- Working-efficiency rules exist: prefer dedicated tools; use scoped `rg` when terminal search is needed; avoid large `cat` or unbounded `find`/`grep`; create parent directories before writing; avoid re-reading files; avoid external fetches; use non-interactive Nx flags when Nx is present.

## 4. Verify documentation routing and indexes

In a monorepo, verify:

- Every manifest-bearing app, library and tool project has its own `README.md` and `docs/index.md`.
- Root `README.md` links to root `docs/index.md`; each package `README.md` links only to its own `docs/index.md`.
- Non-project parent and group folders may have `docs/index.md` but never require or own a `README.md`.
- Root `docs/index.md` links top-level group indexes under `## Groups` and standalone package indexes under `## Packages`, with no package row duplicated in a group index.
- Group `docs/index.md` links child group indexes under `## Groups` and direct child package indexes under `## Packages`.
- Every non-root docs index appears exactly once in its nearest parent docs index.
- No package-specific docs live in root or group `docs/` folders.

For every `docs/index.md`, verify:

- Tables have `Document | Summary | Read when` columns.
- Every row link resolves to a real file.
- Every document in that docs folder appears exactly once, excluding `index.md` and hidden files.
- Every `Read when` entry is a short task-oriented trigger ending with a period.
- Group index rows for child group indexes use the `## Groups` section and workspace-relative link text.
- Group index rows for child package indexes use the `## Packages` section and workspace-relative link text.

Use `doc-manager` for repairs and `readme-manager` for README pointer fixes.
If the project has no docs folder yet, report it and offer to initialize one with `readme-manager` and `doc-manager` instead of inventing docs.

## 5. Verify ADR routing

- If `docs/adr/` exists, root `docs/index.md` has an `## ADR` group listing every ADR with a summary and `Read when` trigger.
- ADR rows matching architecture, state, persistence, remotes, and tooling use the vocabulary users ask about, including common alternative names such as `NgRx` or `SignalStore` when relevant.
- Existing ADR records have a clear status (`Accepted`, `Proposed`, `Superseded`, `Deprecated`) and valid relative references.
- Project skills or docs that implement an ADR link back to the relevant ADR when the decision is non-obvious.
- Missing ADR index rows or broken links are repaired with `doc-manager` conventions; new or superseding decisions belong to `adr-creator`.

If `docs/adr/` does not exist, report that no ADR routing is present and skip ADR-specific repairs unless the user asks to establish ADRs.

## 6. Verify skills and references

- Each `SKILL.md` description states both the capability and when to use it.
- Every `references/` or `templates/` path mentioned in a `SKILL.md` exists.
- Every skill named in another skill or `AGENTS.md` exists in `.agents/skills/` or is explicitly external.
- Relevant project skills link to the docs and ADRs they depend on using project-root-relative paths, or point to the `## ADR` group in `docs/index.md`.
- Use `skill-writer` for structural skill fixes and `instructions-writer` for instruction wording changes when those skills exist.

## 7. Verify devcontainer search tooling

- When `.devcontainer/Dockerfile` exists, check that `ripgrep` is installed or the base image already provides `rg`.
- If missing, add `ripgrep` to the existing apt package list in the same `RUN` layer and tell the user to rebuild the devcontainer.
- If the project uses a non-apt base image, report the missing `rg` and do not add a guessed package command.

## 8. Validate and report

1. Validate every touched index: links resolve, all docs are indexed once, and tables have the required three columns.
2. Validate every touched `SKILL.md` frontmatter name matches its directory and referenced files exist.
3. Check that no em dashes or malformed Markdown were introduced.
4. Report pass or fail for each area: synced agent surface, `AGENTS.md` routing, documentation indexes, ADR routing, skills and references, and devcontainer search tooling.
5. List files changed and exact follow-ups, such as rerunning `dotfiles agent` or rebuilding the devcontainer.
