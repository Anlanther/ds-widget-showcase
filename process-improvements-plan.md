# Showcase Process, Tooling and File-Size Improvement Plan

Status: Implemented.
Last updated: 2026-12-25.
This plan records the tooling, documentation and file-size work that followed the cross-domain platform work documented in [platform-architecture.md](./docs/platform-architecture.md) and [repository-structure.md](./docs/repository-structure.md).
The earlier cross-domain composition and movable ownership stages were already implemented and validated before this work started.
Release, composition authoring and workflow expansion stages remained out of scope for this plan.

## Goals delivered

- Reduced duplicated context between skills, instructions and docs.
- Removed local feedback-loop friction around snapshots, stale servers and remote readiness.
- Added automated documentation integrity checks in npm, Nx and CI.
- Added one widget onboarding checklist and one local backend recipe guide.
- Split large mixed-responsibility tooling, backend, showcase and widget files without changing public behavior.
- Preserved all stable widget identities, app and workspace keys, ports, placement IDs and build output paths.

## Workstream A: Local feedback loop and tooling

Status: Implemented.

- `package.json` `test:visual:update` now uses `--update-snapshots=changed`.
- Added `npm run stop:local` through `tools/local-dev/stop-local.mjs`.
- `stop:local` stops showcase, gateway, backend and widget dev servers from the port registry and validated widget inventory.
- `tests/utils/remotes.ts` derives default containers from the gateway manifest and supports explicit spec subsets.
- `core-grid`, `showcase-console` and `interop` specs now pass explicit remote subsets.
- Documented stale server handling, snapshot updates and generator sequencing in `docs/testing.md`, `docs/widget-onboarding.md`, `tools/local-backend/docs/local-backend.md`, `tools/local-widget-host/docs/local-widget-host.md`, `AGENTS.md` and `.github/instructions/nx-instructions.md`.
- Documented the brief Nx ts-node fallback lifecycle instead of adding new SWC dependencies.
- Added repeated-fixture editing and targeted-validation guidance to `AGENTS.md`.

## Workstream B: Documentation validation gate

Status: Implemented.

- `tools/docs-check/check-docs.mjs` and `tools/docs-check/check-docs.test.mjs`.
- The checker also verifies that the root and group docs indexes form one complete hierarchy.
- Added `tools/docs-check/project.json` under the `docs` Nx project name with `docs:check`, `docs:test` and `npm run docs:check`.
- Added `npm run test:tools` coverage for the docs checker.
- Added the checker to `.github/workflows/ci.yml`.
- Added `tools/docs-check/README.md`, `tools/docs-check/docs/index.md` and `tools/docs-check/docs/check-docs.md`.
- Fixed existing docs failures found by the checker: stale deployment workflow links, a missing icons README docs pointer, a broken shared-state docs index table and the literal dash in `AGENTS.md`.

## Workstream C: Onboarding checklist and local backend recipes

Status: Implemented.

- Added [widget-onboarding.md](./docs/widget-onboarding.md) and indexed it.
- Added [recipes.md](./tools/local-backend/docs/recipes.md) and indexed it.
- Linked onboarding from the widget manager skill, widget generator docs and domain ownership docs.
- Moved detailed fixture, composition, access-rule, capability and revision guidance into recipes.
- Documented full workspace access keys such as `app:builtin:research-workspace:research` and nested widget keys.

## Workstream D: Skill and instruction reductions

Status: Implemented.

- `widget-manager` reduced from 189 to 98 lines.
- Added `references/creating-a-widget.md`, `references/widget-grids.md` and `references/widget-charts.md`.
- `widget-kit-manager` reduced from 140 to 105 lines.
- Added `references/toolkit-exemplars.md`.
- Removed repeated command blocks from skills and linked to canonical docs.
- Updated `AGENTS.md`, `.github/instructions/nx-instructions.md` and `.github/copilot-instructions.md` routing where needed.
- Updated `docs/domain-ownership.md`, generator docs and local backend docs to point to the new canonical files.

## Workstream E: Tooling and backend decomposition

Status: Implemented.

- `widget-inventory.mjs` reduced from 497 to 149 lines and split into scan, metadata, config reader and interop wire-value modules.
- `project-registry.mjs` reduced from 384 to 72 lines and split into record validation, shared package validation, team validation and CODEOWNERS modules.
- `check-projects.mjs` reduced from 210 to 74 lines and split into ownership, widget metadata and composition checks.
- `composition.mjs` reduced from 266 to 89 lines and split into workspace, placement and link validators.
- `mock-oauth.mjs` reduced from 325 to 157 lines and split into OAuth core, identity data and access rules.
- `state-store.mjs` reduced from 375 to 113 lines and split into store orchestration, normalization and legacy migration.
- `catalog-routes.mjs` reduced from 325 to 9 lines and split into app routes, workspace routes and shared helpers.
- `normalizers.mjs` reduced from 243 to 10 lines and split into focused normalizer modules.
- All existing facade exports and behavior were preserved.

## Workstream F: Showcase and widget state decomposition

Status: Implemented.

- `shell-navigation.store.ts` reduced from 410 to 345 lines with pure tab comparison and route reconciliation helpers.
- `widget-menu.ts` reduced from 455 to 348 lines with filter and position helpers.
- `workbench.store.ts` reduced from 356 to 282 lines with widget operations and save queue helpers.
- `core-grid-grid-session.ts` reduced from 218 to 94 lines with editable and server sessions.
- `core-grid.store.ts` reduced from 390 to 354 lines with grid state helpers.
- Public store, component and widget APIs remain unchanged.

## Workstream G: Documentation reductions

Status: Implemented.

- `docs/workspace.md` reduced from 339 to 57 lines and now links to project references and the new command reference.
- Added `docs/workspace-commands.md` with the build, test, serve, lint, validation, generation and cleanup command catalog.
- `docs/shared-widget-components.md` reduced from 193 to 150 lines by linking toolkit details to package and shared-library docs.
- `apps/showcase/docs/module-federation.md` reduced from 169 to 132 lines and fixed malformed inline code in its validation block.
- `apps/showcase/docs/state-management.md` reduced from 164 to 151 lines by removing duplicated ownership detail.
- `docs/design-system-development.md` reduced from 224 to 202 lines by linking command catalogs.
- Updated project counts from 46 to 47 after adding the `docs` Nx project.
- Added `docs` to `docs/workspace-projects/workspace-tooling.md` and the root package index.

## File reduction results

| File                                                                             | Before | After | Result                                           |
| -------------------------------------------------------------------------------- | ------ | ----- | ------------------------------------------------ |
| `tools/projects/widget-inventory.mjs`                                            | 497    | 149   | Split into 5 modules, largest 168 lines.         |
| `tools/projects/project-registry.mjs`                                            | 384    | 72    | Split into 5 modules, largest 136 lines.         |
| `tools/projects/check-projects.mjs`                                              | 210    | 74    | Split into 4 modules, largest 82 lines.          |
| `tools/projects/composition.mjs`                                                 | 266    | 89    | Split into 4 modules, largest 120 lines.         |
| `tools/local-backend/mock-oauth.mjs`                                             | 325    | 157   | Split into identity and access-rule modules.     |
| `tools/local-backend/state-store.mjs`                                            | 375    | 113   | Split into normalization and migration modules.  |
| `tools/local-backend/catalog-routes.mjs`                                         | 325    | 9     | Split into app, workspace and helper modules.    |
| `tools/local-backend/normalizers.mjs`                                            | 243    | 10    | Split into focused normalizer modules.           |
| `apps/showcase/src/app/shell/state/shell-navigation.store.ts`                    | 410    | 345   | Extracted comparison and reconciliation helpers. |
| `apps/showcase/src/app/features/workbench/components/widget-menu/widget-menu.ts` | 455    | 348   | Extracted filter and position helpers.           |
| `apps/showcase/src/app/features/workbench/state/workbench/workbench.store.ts`    | 356    | 282   | Extracted widget operations and save queue.      |
| `apps/widgets/core/core-grid/src/app/state/core-grid.store.ts`                   | 390    | 354   | Extracted grid state helpers.                    |
| `apps/widgets/core/core-grid/src/app/state/core-grid-grid-session.ts`            | 218    | 94    | Extracted editable and server sessions.          |
| `.agents/skills/widget-manager/SKILL.md`                                         | 189    | 98    | Added 3 focused references.                      |
| `.agents/skills/widget-kit-manager/SKILL.md`                                     | 140    | 105   | Added toolkit exemplar reference.                |
| `docs/workspace.md`                                                              | 339    | 57    | Moved commands to `docs/workspace-commands.md`.  |
| `docs/shared-widget-components.md`                                               | 193    | 150   | Linked detailed toolkit and panel docs.          |
| `apps/showcase/docs/module-federation.md`                                        | 169    | 132   | Trimmed local run commands.                      |
| `apps/showcase/docs/state-management.md`                                         | 164    | 151   | Trimmed duplicated placement detail.             |
| `docs/design-system-development.md`                                              | 224    | 202   | Linked the command reference.                    |

The largest remaining modules are cohesive state containers rather than mixed-responsibility files.
Further splitting `shell-navigation.store.ts`, `widget-menu.ts` or `core-grid.store.ts` would move signal ownership into extra indirection without a clear new owner.

## Validation completed

- `npm run docs:check` passed.
- `npm run test:tools` passed all 24 tests.
- `npx nx run projects:check`, `npx nx run ports:check`, `npx nx run interop:check-docs` and `npx nx run design-system-tokens:check-generated` passed.
- `npx nx run docs:check` passed.
- `npm run lint:styles` passed.
- `npx nx run-many -t lint` passed for all 47 projects.
- `npx nx run-many -t build --skip-nx-cache` passed for all 40 buildable projects.
- `npm run stop:local` passed and stops all configured local server ports.
- `npm run test:visual` passed all 33 tests from fresh servers.
- An initial full visual run had two test failures that passed individually and passed in the clean full rerun, confirming the value of the stale-server reset workflow.

## Deviations and notes

- `@swc-node/register` and `@swc/core` were not added; the observed ts-node fallback is documented instead of expanding dependencies.
- No new ADR was required because these changes are mechanical splits, validation gates and workflow fixes rather than new architecture decisions.
- Scaling phases 3 through 5 were not started.
- No production identities, hosting, storage or release approver decisions were invented.

## Remaining follow-up

- Run an `agent-efficiency-audit` after future doc, skill, ADR or package-discovery changes.
- Revisit the remaining largest state containers only if a new consumer or responsibility appears.
- Continue using `npm run stop:local` before visual runs when backend code, seeds, compositions or widget inventory change.
