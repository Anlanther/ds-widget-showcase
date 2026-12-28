# Anlanther's Agent Instructions

These are common instructions for agents used in this project.

## Writing and Formatting

- Never use em dash or en dash characters. Use a plain dash "-" instead.
- When writing or substantially editing long Markdown files, put each full sentence on its own line.
- Render diagrams in Markdown documents as `mermaid` code blocks instead of ASCII or text art.
- Preserve normal Markdown structure, but avoid wrapping multiple sentences onto one physical line.
- When writing commit messages, NEVER auto-add your agent name as co-author.
- Never manually modify CHANGELOG.md files or any files that are marked as auto-generated.
- When editing a file that exceeds 500 lines, review the whole file and refactor it into smaller, cohesive modules. Apply SOLID principles and favor composability when deciding where to split.

## Technical Decisions

- When making technical decisions, do not give much weight to development cost. Instead, prefer quality, simplicity, robustness, scalability, and long term maintainability.
- Route all date and time logic in `apps/`, `libs/`, `tools/`, `tests/`, and `reference-components/` through `DateService` from `@date-service/date-service`; see `.github/instructions/dates-instructions.md`. Do not use native Date APIs, `Intl.DateTimeFormat`, direct Luxon, or `DatePipe` in TypeScript.
- Route all cross-widget messaging, app channels, and widget-to-host commands through `@interop/interop`; follow `.github/instructions/interop-instructions.md` and load the `interop-manager` skill for interop work.
- Treat widget remotes as content-only and let the host own the widget frame, window chrome, metadata badge, and loading/error states; render host workspace, dialog, and preview frames with `app-widget-frame` variants, never render frames inside widget remotes, and keep `hostContractRange` aligned with host contract `2.0.0`.
- Open another widget in a host-owned dialog only through `HostCommandType.WidgetDialogOpen` from `HostCommandService`; target it by stable `widgetType`, read optional context from `host().dialog?.context`, never import peer widgets or render widget dialogs directly, rely on the host-owned headerless `ds-dialog` and window frame with optional `movable` and `confirmClose`, and see ADR 0012.
- Give every widget remote exactly one `project:<id>` and one `domain:<id>` Nx tag backed by records in `configuration/projects/<project-id>.json`, `configuration/domains/<domain>.json` and `configuration/widgets/<widget-type>.json`, under the matching `apps/widgets/<domain>/<widget-group>/<widget>` path, regenerating `.github/CODEOWNERS` and validating with `npx nx run projects:check`; load the `domain-manager` skill for record, tag or CODEOWNERS changes. Tags are ownership labels, never permission or placement rules; see `configuration/docs/domain-ownership.md` and `configuration/docs/widget-lifecycle.md`.
- Generate widget remotes one at a time with `NX_TUI=false NX_DAEMON=false npx nx g @workspace/widget-plugin:widget-library <name> --project <project-id> --group <widget-group>` after registering the project and domain widget group; never edit `apps/showcase/public/module-federation.manifest.json` or `apps/showcase/project.json` `implicitDependencies` by hand. Keep Nx names, container names, widget types, ports, placement IDs and build output paths stable across moves, run `npx nx run local-widget-host:sync-manifest` and `npx nx run ports:check` after moves, and see ADR 0005 and `configuration/docs/widget-onboarding.md` for inventory rules and rejection cases.
- Keep widget lifecycle decisions in `configuration/widgets/<widget-type>.json` and operational use in host-side aggregate usage data, not in compiled widget metadata; the Lifecycle console is read-only, and replacement, merge, retirement and deletion follow the manual checklist in `configuration/docs/widget-lifecycle.md` without mutation tooling; see ADR 0008.
- Record every shared `libs/widget-kit/<family>` package in the owning project's `sharedPackages` registry entry with maintainers, reviewers, supported consumers, compatibility window and consumer validation commands, register its runtime in `createSharedConfig()`, and validate with `npx nx run projects:check`; see `docs/shared-widget-components.md`. Never import one widget remote from another or require a host change for a shared component.
- Tag domain-owned mock service libraries with the same `project:<id>` and `domain:<id>` pair as widget remotes and record the owning project in `configuration/projects/<project-id>.json`; `order-service` belongs to `order-execution` under `trading-execution` and `user-directory-service` belongs to `employee-directory` under `people-rewards`; validate with `npx nx run projects:check`. `libs/instrument-service` and `libs/chat-service` remain shared mock services without ownership tags.
- Onboard workflow owners and apps through `configuration/projects/<project-id>.json` and `configuration/apps/<workflow-id>` with `ownerProjectId`; record required launch gates and pilot evidence in `configuration/launch-gates.json`, refresh `configuration/measurements/pilot.json` when deterministic cross-domain counts change, and never declare production support without passed gates and explicit `productionOnboarding.approvedProjects` approval; validate with `npx nx run projects:check` and see `configuration/docs/launch-gates.md`.
- Keep deployed widget discovery data-only, request and load widget code only for rendered placements, and render a failed remote as the retryable `widget-loading-error` placeholder without throwing or blocking sibling widgets or unrelated workspaces; check `resource.error()` before reading `resource.value()` in templates.
- Treat release descriptors in `configuration/releases`, environment pointers in `configuration/environments` and the host profile in `configuration/host` as reviewed immutable records; publish built widget assets with `node tools/releases/publish-release.mjs` and validate with `npx nx run releases:check`; see `configuration/docs/widget-release-model.md` and `tools/releases/docs/releases.md`. Never overwrite a versioned asset path or edit release records to bypass validation; promote and roll back through revision-checked local endpoints.
- Use the `release-manager` skill to trigger or explain GitHub Actions workflows, site deployments, widget mock deployments and widget release publication, promotion, rollback or disable actions; read `docs/workflows.md` for every workflow and `docs/deployment.md` for deployment environments, widget selection, tags and production boundaries.
- Publish only versioned identifiers and validated payloads on interop channels; never publish holdings, ratings, exposures, or entitlements, and declare each widget's `publishes` and `subscribes` capability metadata in its metadata file.
- Keep shared composition definitions and environment publications in backend records and `configuration/apps/<workflow-id>/composition.json` with stable placement IDs and revision-checked writes; authorize authoring and publication through the owner project's workflow maintainer teams without granting widget release rights, and keep per-user placements, state, channels and preferences separate from composition, publication and release records; see `apps/showcase/docs/compositions.md` and ADR 0008.
- Route all widget chart rendering through `@widget-kit/chart` and Highcharts; render `<wk-chart>` instead of importing Highcharts directly in widgets, keep Highcharts credits enabled unless `WK_CHART_LICENSE_ACTIVE` or `provideWkChartConfig()` disables them under a license, and follow `.github/instructions/charts-instructions.md` and the `chart-manager` skill.
- Treat apps and workspaces as shared backend catalog data seeded and owned by `tools/local-backend`; require canonical app categories from `configuration/app-categories.json` for seeds and `/api/apps` payloads, expose them through `/api/app-categories` to the route-scoped `AppCategoriesStore`, and mutate apps only through capability-gated `/api/apps` endpoints and the route-scoped `AppCatalogStore`, while per-user state keeps favourites, widget instances, widget state, channels, and preferences; never define static app or workspace lists in showcase, and see ADR 0007 for the catalog contract and cleanup rules and ADR 0002 for category accents.
- Add stable `data-test` attributes to showcase and widget templates; follow `.github/instructions/test-ids-instructions.md` for scope IDs, placement, widget dialog locators, and Playwright `getByTestId` usage.
- Keep every user-facing surface mobile friendly; follow `.github/instructions/mobile-instructions.md` and ADR 0006 for touch targets, responsive overlays, hover gating, safe areas, breakpoints, and compact layouts.
- Use the shared Storybook catalog in `libs/design-system/ui/.storybook` for design-system, widget-kit, widget-frame and widget `storybook/` stories; register `@storybook/addon-docs` with in-process `@storybook/angular-vite` metadata extraction, keep global autodocs enabled, do not add Compodoc or `@storybook/addon-actions`, and follow `.github/instructions/storybook-instructions.md` and `docs/storybook.md`.

## Testing and Engineering Quality

- When doing bug fixes, always start with reproducing the bug in an E2E setting as closely aligned with how an end use. This makes sure you find the real problem so your fix will actually solve it.
- When end-to-end testing a product, be picky about the UI you see and be obsessed with pixel perfection. If something clearly looks off, even if it is not directly related to what you are doing, try to get it fixed along
- For design system component, package, token, placement, or story work, read `docs/design-system.md` first; it is the authoritative package map and dependency graph, and placement decisions must cite it. Update `docs/design-system.md` whenever package responsibilities or the dependency graph change.
- Use the configurable `accents` palette (`--ds-accent-color-<key>`) and `--ds-accent-width` for categorical identity accents and accent lines; never repurpose semantic status tones for identity colors, and resolve missing or unknown accent keys to neutral; see ADR 0002.
- Apply that same high standard to engineering excellence: lint, test failures, and test flakiness. If you see one, even if it is not caused by what you are working on right now, still get it fixed.
- When changing responsive behavior, overlays, forms, or workbench layout, run `npm run test:visual`; it includes the mobile portrait and landscape coverage in `tests/shell/mobile.spec.ts`.
- Keep host widget dialogs covered in `tests/shell/widget-dialogs.spec.ts`, including movement and close confirmation, and mobile bottom-sheet dialog behavior in `tests/shell/mobile.spec.ts`; target widgets through `HostCommandService`, never through peer imports; see ADR 0012.
- Suite selection is registry-driven: register every root spec in the owning project record's `e2eSuites`, run `npm run test:e2e:plan` to see affected suites, and run `npm run test:e2e:affected` instead of guessing spec paths.
- Run `npm run stop:local` before `npm run test:visual` when backend code, seeds, compositions or widget inventory changed so Playwright does not reuse stale servers.
- Treat the seeded research workspace as the cross-domain pilot regression: run `npx nx run projects:check`, `npx nx run interop:check-docs`, `npx nx run ports:check`, and `npm run test:visual -- tests/compositions/research-workspace.spec.ts` when changing ownership records, interop contracts, seeded apps, compositions, or pilot widgets.
- Run `npm run test:visual -- tests/examples/trading-execution.spec.ts` when changing `order-blotter`, `order-service`, `order-execution` or the seeded `Trading Execution` app.
- Run `npx nx run design-system:build-storybook` and `npm run test:deploy-storybook` after changing Storybook configuration, docs, or stories, and treat page and console errors as failures.

## Devcontainer and Networked Commands

- Before running, documenting, or generating commands that start a server, host, preview, Storybook, or any other network-facing process, read `.devcontainer/devcontainer.json`.
- In a devcontainer, every port that the browser on the host opens through `localhost` must be listed in `forwardPorts`, even when the process binds `0.0.0.0` inside the container.
- When adding or generating an app, widget remote, or other served service, update `.devcontainer/devcontainer.json` `forwardPorts` alongside the manifest and project configuration, and keep generators that assign ports in sync.
- Verify local URLs and cross-origin remote entries from the host side of the devcontainer, not only from inside the container.

## Architecture Decision Records

- Before answering a state-ownership, architecture, or tooling-choice question, or making a significant design choice, check the `## ADR` group in `docs/index.md` and open every ADR whose `Read when` entry matches the topic.
- Treat `Accepted` ADRs as constraints; if a task requires changing a decision, explain the conflict and update the matching ADR instead of contradicting it silently.
- Read matching ADRs, docs, and skills before answering questions that require no code edit.
- Record significant technical decisions and debates in `docs/adr/` as numbered ADRs using the `adr-creator` skill.
- Capture rejected alternatives and debate context, not only the final choice.
- Update or merge related ADRs instead of accumulating superseded records, and update the ADR group in `docs/index.md` when adding or changing a record.

## Project Discovery and Documentation

- Before editing code in an app or library, read that package's `README.md`, then its `docs/index.md`, then only the documents whose `Read when` entry matches the task; widget packages are nested at `apps/widgets/<domain>/<widget-group>/<widget>` and keep their own `README.md` and `docs/index.md`.
- When a task spans packages in one group or needs group conventions, also read the nearest group `docs/index.md`; non-project group folders have no `README.md` and are discovered through the docs index hierarchy.
- For cross-package or workspace-level work, read the root `README.md`, then the root `docs/index.md`, then the matching group or package `docs/index.md` and only the documents whose `Read when` entry matches the task.
- Read `docs/repository-structure.md` for directory responsibilities, `docs/team-boundaries.md` for ownership and team boundaries, `docs/platform-architecture.md` for how the host, widgets, compositions and releases work together, and `configuration/docs/domain-onboarding.md` for placement rules, onboarding steps and pending onboarding before changing workspace-wide structure or onboarding a domain.
- Use the docs index instead of scanning the repo; do not open documents whose `Read when` entry does not match the task.
- When the project has task-specific instructions under `.github/instructions/`, read the matching file before editing: `angular-instructions.md` for Angular code changes, `nx-instructions.md` for Nx project configuration, generators, CI, shared package registry or workspace configuration changes, `dates-instructions.md` for any date or time work, `test-ids-instructions.md` for adding or using `data-test` attributes, `mobile-instructions.md` for responsive, touch, overlay, or compact layout changes, `styling-instructions.md` for SCSS, Sass helpers, shared styles, or visual styling changes, and `storybook-instructions.md` for Storybook configuration, docs, stories, or widget `storybook/` folders.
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
- Create parent directories with `create_directory` before writing a file into a new directory.
- Do not re-read the same file or document in one thread; rely on outlines, search, and already-loaded context.
- Prefer repository docs and code over external `fetch`; do not fetch web pages unless the task requires external information.
- Run Nx commands non-interactively in agent terminals with `NX_TUI=false` or `--output-style=stream`; set `NX_DAEMON=false` when the daemon cannot create sockets.
- Prefer targeted project lint, build and test commands before broad checks, and inspect only the failing tail of long output after a failure.
- When editing repeated fixture or import blocks, anchor on unique surrounding context or rewrite the small file, then verify the insertion point before continuing.
