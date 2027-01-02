# Anlanther's Agent Instructions

These are common instructions for agents used in this project.

## Writing and Formatting

- Never use em dash or en dash characters. Use a plain dash "-" instead.
- When writing or substantially editing long Markdown files, preserve normal Markdown structure and put each full sentence on its own physical line.
- Render diagrams in Markdown documents as `mermaid` code blocks instead of ASCII or text art.
- When writing commit messages, NEVER auto-add your agent name as co-author.
- Never manually modify CHANGELOG.md files or any files that are marked as auto-generated.

## Technical Decisions

- When making technical decisions, do not give much weight to development cost. Instead, prefer quality, simplicity, robustness, scalability, and long term maintainability.
- When substantially rewriting a file, or when a change would push a file past 500 lines, split it into smaller, cohesive modules and favor composability and SOLID principles when deciding where to split.
- When an unrelated small edit touches a legacy file over 500 lines, flag the split as a follow-up instead of performing a large refactor in the same change.

## Testing and Engineering Quality

- For bug fixes, start by reproducing the bug in a Playwright E2E test that matches how a user hits it.
- When testing a product end to end, inspect the UI critically and fix visible inconsistencies you encounter, even when they are unrelated to the current task.
- Fix failing lint, failing tests, and flaky tests you encounter, even when they are unrelated to the current task.
- Never guess spec paths: register every root spec in the owning project record's `e2eSuites`, then select and run affected suites with `npm run test:e2e:plan` and `npm run test:e2e:affected`.
- Run `npm run storybook:docs:check` when changing design system stories, showcase component stories or story fixtures, showcase story exemptions, widget stories, widget Storybook docs, or widget docs markdown.

## Devcontainer and Networked Commands

- Before running, documenting, or generating commands that start a server, host, preview, Storybook, or any other network-facing process, read `.devcontainer/devcontainer.json`.
- In a devcontainer, every port that the browser on the host opens through `localhost` must be listed in `forwardPorts`, even when the process binds `0.0.0.0` inside the container.
- When adding or generating an app, widget remote, or other served service, update `.devcontainer/devcontainer.json` `forwardPorts` alongside the manifest and project configuration, and keep generators that assign ports in sync.
- Verify local URLs and cross-origin remote entries from the host side of the devcontainer, not only from inside the container.

## Architecture Decision Records

- Before answering a state-ownership, architecture, or tooling-choice question, or making a significant design choice, check the `## ADR` group in `docs/index.md` and open every ADR whose `Read when` entry matches the topic.
- Treat `Accepted` ADRs as constraints; if a task requires changing a decision, explain the conflict and update the matching ADR instead of contradicting it silently.
- Record significant technical decisions and debates in `docs/adr/` as numbered ADRs using the `adr-creator` skill, including rejected alternatives and debate context.
- Update or merge related ADRs instead of accumulating superseded records, and update the ADR group in `docs/index.md` when adding or changing a record.

## Project Discovery and Documentation

- Before editing code in an app or library, read that package's `README.md`, then its `docs/index.md`, then only the documents whose `Read when` entry matches the task; widget packages are nested at `apps/widgets/<domain>/<widget-group>/<widget>` and keep their own `README.md` and `docs/index.md`.
- When a task spans packages in one group or needs group conventions, also read the nearest group `docs/index.md`; non-project group folders have no `README.md` and are discovered through the docs index hierarchy.
- For cross-package or workspace-level work, read the root `README.md`, then the root `docs/index.md`, then the matching group or package `docs/index.md` and only the documents whose `Read when` entry matches the task.
- Read `docs/repository-structure.md` for directory responsibilities, `docs/team-boundaries.md` for ownership and team boundaries, `docs/platform-architecture.md` for how the host, widgets and releases work together, and `configuration/docs/domain-onboarding.md` for placement rules, onboarding steps and pending onboarding before changing workspace-wide structure or onboarding a domain.
- Non-core teams never edit core-owned paths; they raise core requests through `showcase-rubric`, and approved host changes are implemented through `showcase-host-manager`.
- Use the docs index instead of scanning the repo; do not open documents whose `Read when` entry does not match the task.
- Keep this file to always-on guidance: add topic rules to `.github/instructions/<topic>-instructions.md` and route them from the topic table instead of adding bullets here.
- Read every matching topic owner before editing; load skills named in the table with the `skill` tool:

| Topic                                                                                                         | Read first                                                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Angular code                                                                                                  | `.github/instructions/angular-instructions.md`                                                                                                                                                                                                                                      |
| Date and time                                                                                                 | `.github/instructions/dates-instructions.md`                                                                                                                                                                                                                                        |
| Nx configuration, generators, shared package registry, CI                                                     | `.github/instructions/nx-instructions.md`                                                                                                                                                                                                                                           |
| Styling and accents                                                                                           | `.github/instructions/styling-instructions.md`, ADR 0002                                                                                                                                                                                                                            |
| Mobile and touch                                                                                              | `.github/instructions/mobile-instructions.md`, ADR 0006                                                                                                                                                                                                                             |
| Test IDs and Playwright locators                                                                              | `.github/instructions/test-ids-instructions.md`                                                                                                                                                                                                                                     |
| Testing, E2E suites and validation commands by change type                                                    | `docs/testing.md`, `showcase-rubric`                                                                                                                                                                                                                                                |
| Storybook                                                                                                     | `.github/instructions/storybook-instructions.md`, `docs/storybook.md`                                                                                                                                                                                                               |
| Charts                                                                                                        | `.github/instructions/charts-instructions.md`, `chart-manager`                                                                                                                                                                                                                      |
| Interop, app channels, host commands, widget dialogs                                                          | `.github/instructions/interop-instructions.md`, `interop-manager`, ADR 0012                                                                                                                                                                                                         |
| Widget remotes, host frame ownership, remote loading and error states, host contract                          | `widget-manager`, `apps/showcase/docs/module-federation.md`, ADR 0003, ADR 0009, ADR 0021, ADR 0022                                                                                                                                                                                 |
| Ownership, domains, project records, widget lifecycle, launch gates                                           | `.github/instructions/nx-instructions.md`, `domain-manager`, `mock-services-manager`, `configuration/docs/widget-lifecycle.md`                                                                                                                                                      |
| App composition, evolution, workspace layout, HTML workflow ports and local review mockups                    | `app-creator`, `docs/platform-architecture.md`, `docs/repository-structure.md`                                                                                                                                                                                                      |
| End-of-development conformance review, rubric scores and core requests                                        | `showcase-rubric`                                                                                                                                                                                                                                                                   |
| Showcase host shell, global chrome, routing, host runtime, catalogue loading and host command handlers        | `showcase-host-manager`, `apps/showcase/docs/index.md`, `docs/platform-architecture.md`, ADR 0006                                                                                                                                                                                   |
| Access levels, policies, widget feature permissions, personas, groups, roles, capabilities and session access | `access-manager`, `docs/adr/0007-state-persistence-auth-and-app-catalog.md`, `docs/adr/0014-persisted-access-policies-and-app-seeds.md`, `docs/adr/0021-widget-feature-permissions-and-backend-state-enforcement.md`, `docs/adr/0023-tester-persona-and-non-admin-role-baseline.md` |
| Shared widget-kit packages                                                                                    | `widget-kit-manager`, `docs/shared-widget-components.md`                                                                                                                                                                                                                            |
| Releases, deployments, workflows                                                                              | `release-manager`, `configuration/docs/widget-release-model.md`, `docs/workflows.md`                                                                                                                                                                                                |
| Shared catalog, app categories, state ownership                                                               | `state-management`, ADR 0007, ADR 0008                                                                                                                                                                                                                                              |
| Design system components, tokens, placement, stories                                                          | `docs/design-system.md` (authoritative package map and dependency graph; update it with package or dependency-graph changes), `ds-manager`                                                                                                                                          |

- Components must consume backend access decisions and platform capabilities instead of hardcoded role or group names, and UI filtering is not a security boundary; load `access-manager` when changing access levels, policies, personas, roles or capabilities.
- Before editing code or docs, load every matching skill with the `skill` tool and read its `references/` files only when its `Read when` table says they apply; do not read `.agents/skills/*/SKILL.md` directly when the `skill` tool is available.
- Load `doc-manager` before changing docs or docs indexes and `readme-manager` before changing READMEs when those skills exist.
- Keep every non-ADR document forward-looking and self-contained: describe current contracts, behavior and procedures in the present tense, define or link concepts the document relies on, and do not narrate change history, migration status or prior conversation context; record decisions, rejected alternatives and historical context in ADRs.
- Update the nearest `docs/index.md` whenever documents are added, renamed, removed, or changed in purpose, and update the nearest parent group index when a package or child group moves.
- Run `npm run docs:check` after changing docs, indexes, README pointers, ADR rows or Markdown links; see `tools/docs-check/docs/check-docs.md`.

## Working Efficiently

- Prefer the dedicated tools over shell commands: use `read_file`, `grep`, `find_path`, `list_directory`, `edit_file`, and `write_file`.
- When a terminal search is necessary, use `rg` (ripgrep) with a path and glob filter, for example `rg -n "pattern" apps/showcase -g '*.ts'`; `rg` is installed in devcontainers.
- Use `**/`-rooted globs for nested files in `find_path` and `grep`, and switch to `rg` with an explicit path after one no-match result instead of retrying similar patterns.
- If a shell or build tool is unavailable, report which validation commands could not run instead of retrying the tool or delegating the same command.
- Do not `cat` large files or run unbounded `find`, `ls -R`, or recursive `grep` in the terminal; their output is truncated and wastes context.
- Choose the smallest timeout tier that fits the command (`timeout_ms` on the terminal tool). Prefer targeted, cached commands so most work stays in the Fast tier; timeouts are a safety valve, not the efficiency mechanism.

| Tier     | `timeout_ms` | Use for                                                                                                |
| -------- | ------------ | ------------------------------------------------------------------------------------------------------ |
| Fast     | `120000`     | Single-project build, lint or test, docs and tooling checks, one Playwright spec                       |
| Standard | `300000`     | Multi-project `run-many` for a domain or affected set, visual suite, release prepare for a few widgets |
| Extended | `900000`     | Full workspace `run-many -t build`, Storybook build plus story E2E, full E2E suites                    |

- Escalate to a larger tier only when narrowing cannot shrink the work (`-p`, `--projects`, `nx affected`); run long commands with `NX_TUI=false --output-style=stream` so partial output is useful.
- Start long-running servers in the background and poll readiness instead of waiting for completion.
- When a terminal command times out, cancel it, review its partial output to see what actions can be taken from it, and continue with those actions or a new approach; rerun the same command only when necessary.
- Create parent directories with `create_directory` before writing a file into a new directory.
- Do not re-read the same file or document in one thread; rely on outlines, search, and already-loaded context.
- Prefer repository docs and code over external `fetch`; do not fetch web pages unless the task requires external information.
- Run Nx commands non-interactively in agent terminals with `NX_TUI=false` or `--output-style=stream`; set `NX_DAEMON=false` when the daemon cannot create sockets.
- Prefer targeted project lint, build and test commands before broad checks, and inspect only the failing tail of long output after a failure.
- When editing repeated fixture or import blocks, anchor on unique surrounding context or rewrite the small file, then verify the insertion point before continuing.
- Use the `gh` CLI instead of web scraping or raw HTTP calls to inspect repository metadata, PR status, and workflow failures.
