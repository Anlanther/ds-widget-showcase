---
name: app-creator
description: Creates and evolves showcase apps and workspaces, selects or specifies widgets, organises workspace layouts, maps app, workspace and widget permissions, defines typed interop contracts, updates app documentation, plans cleanup or retirement, and translates external HTML or workflow specs into showcase with a GAP register. Use when creating a new app, adding or restructuring workspaces, adding, changing or removing widgets in an app, changing app permissions or user access, changing app events or layout, cleaning up or retiring app elements, porting an HTML demo or workflow prompt, or reviewing how an app fits the platform.
---

# App Creator

This skill owns the composition and lifecycle of showcase apps: app seeds, workspace topology, widget selection or specification, shared component and service boundaries, permission mapping, interop contracts, layout plans, change impact, cleanup plans, app documentation and the GAP register.
The guiding principle is to compose existing platform capabilities and raise gaps instead of re-implementing the shell, routing, permissions infrastructure, interop bus or Module Federation runtime.
The skill writes source-controlled app seeds and delegates implementation details to the owning skills.

Read `AGENTS.md`, the relevant docs indexes and the owning skills first.
Read `docs/platform-architecture.md`, `docs/repository-structure.md` and `configuration/docs/domain-ownership.md` before making workspace-wide or ownership decisions.
Read `configuration/docs/widget-onboarding.md` when new widgets are needed and `configuration/docs/widget-lifecycle.md` when cleaning up or retiring widgets.
Use `domain-manager` for project, domain, ownership tag, CODEOWNERS and launch-gate records.
Use `access-manager` for access levels, policies, personas, groups, teams, roles, capabilities and session access.
Use `widget-manager` for widget remotes, metadata, workbench registration and widget stories.
Use `widget-kit-manager` for shared widget components and toolkits under `libs/widget-kit`.
Use `mock-services-manager` for domain and mock services under `libs/<domain>-service`.
Use `state-management` for state ownership implementation and persistence.
Use `interop-manager` for message types, payloads, catalog metadata, channel runtime and host commands.
Use `chart-manager`, `ds-manager` and `styling-manager` for charts, generic design system UI and styling.
Use `doc-manager`, `readme-manager` and `adr-creator` for docs, READMEs and decision records.
Use `showcase-rubric` for end-of-work conformance scoring and core requests, and `showcase-host-manager` for approved core-owned host changes.
Every path is relative to the project root.

## Index

Read only the files the chosen task mode needs.

| File                                           | Read when                                                                                                                |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `references/platform-mapping.md`               | Translating external concepts, choosing app seed fields, checking host boundaries or documenting an app.                 |
| `references/ownership-and-location.md`         | Choosing a project, domain, widget group, file location or ownership record, or checking stable identity and port rules. |
| `references/widget-selection.md`               | Choosing existing widgets, checking metadata contracts or specifying a new widget.                                       |
| `references/shared-components-and-services.md` | Planning shared components, service boundaries, data ownership, mock service rules or sensitive data handling.           |
| `references/permissions-and-identity.md`       | Mapping access levels, access policies, user types, roles, groups or capabilities, or recording permission gaps.         |
| `references/interop-and-channels.md`           | Defining messages, payloads, publishers, subscribers, channel topology or cross-workspace behavior.                      |
| `references/layout-rules.md`                   | Designing or changing workspace layout, widget sizes, order, layout mode or compact mobile behavior.                     |
| `references/change-and-impact.md`              | Changing an existing app, planning an evolution, checking persisted state impact or choosing a fast path.                |
| `references/cleanup-and-retirement.md`         | Removing, replacing, merging, retiring or refactoring app elements.                                                      |
| `references/gap-analysis.md`                   | Porting an HTML workflow, classifying mismatches and writing the GAP register.                                           |
| `templates/app-plan.md`                        | Planning a new app or a ported workflow.                                                                                 |
| `templates/change-plan.md`                     | Planning a change to an existing app.                                                                                    |
| `templates/gap-register.md`                    | Recording GAPs with options and owners.                                                                                  |
| `templates/app-doc.md`                         | Creating or updating the persisted app document.                                                                         |

## 1. Choose the task mode

Pick one mode before reading references.

| Task mode                            | Output                       | Primary references                                                                                                        |
| ------------------------------------ | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| New app or ported workflow           | App Plan and GAP register    | Platform mapping, ownership, widget selection, shared components and services, permissions, interop, layout, gap analysis |
| Add or restructure workspaces        | Change Plan                  | Platform mapping, ownership, layout rules, change and impact                                                              |
| Add or edit a widget in an app       | Change Plan                  | Widget selection, ownership, shared components and services, change and impact                                            |
| Change interop or events             | Change Plan                  | Interop and channels, change and impact                                                                                   |
| Add or change users or permissions   | Permission change plan       | Permissions and identity, change and impact, plus `access-manager`                                                        |
| Change layout                        | Layout plan                  | Layout rules, change and impact                                                                                           |
| Cleanup, refactor, replace or retire | Cleanup plan                 | Cleanup and retirement, change and impact, ownership and location                                                         |
| Small fast-path change               | Direct edit plus impact note | Only the rules for the touched area                                                                                       |

Use the fast path only for small unambiguous changes such as adding an existing widget to a workspace, reordering `widgetTypes`, updating app or workspace metadata, changing `layoutMode` or updating app documentation.
On every fast path, still preserve stable IDs, check persisted state impact, update app documentation, report GAPs and run targeted validation.

## 2. Inventory the relevant area

1. For a new app, inspect the widget inventory and metadata, message catalog, domain groups, project records, services, identities, policies, existing apps and relevant docs.
2. For an existing app, read the app document, app seed, current workspaces, relevant widget metadata, related message types, services, access policies and tests.
3. For a port or workflow prompt, extract the brief using `references/gap-analysis.md`.
4. Record the current state only for the area the task mode needs; do not load unrelated skills or documents.

## 3. Plan the change

### App seed and workspace shape

Use `references/platform-mapping.md` for app seed fields and workspace semantics.
Choose stable slugs, keys, labels, icons, descriptions, optional badges, layout modes and `widgetTypes` order.
Check `references/ownership-and-location.md` for the app owner project and validation requirements.

### Widgets

Use `references/widget-selection.md` to reuse, extend, replace, retire or specify widgets.
Name each new widget's owning project, domain, capability group, metadata, default size, events, services, shared components and state needs.

### Shared components and services

Use `references/shared-components-and-services.md` to apply the placement table for widget-kit, design system, widget-frame, services, interop, shared-state and widget-local components.
Map domain entities to services and decide state ownership and sensitivity before implementation.

### Interop and channels

Use `references/interop-and-channels.md` to define typed message contracts, minimal identifier-based payloads, publisher and subscriber metadata and channel topology.
Raise cross-workspace and audit requirements as GAPs unless the platform already supports them.

### Permissions and users

Use `references/permissions-and-identity.md` to map personas, groups, access levels, policies and capability needs.
Load `access-manager` for policy and identity implementation.
Treat identity baseline changes and action-level authorization as GAPs requiring explicit confirmation.

### Layout

Use `references/layout-rules.md` to choose `layoutMode`, row bands, widget default sizes, `widgetTypes` order, reading order, compact mobile behavior and access-filtered fallbacks.

### Change impact and documentation

For existing apps, use `references/change-and-impact.md` to record affected widgets, services, events, policies, layout, tests, docs, persisted state and cleanup needs.
Plan updates to the persisted app document at `configuration/docs/app-<slug>.md` using `templates/app-doc.md`; use `doc-manager` for docs structure and index updates.

### GAP register and confirmation

Use `references/gap-analysis.md` and `templates/gap-register.md`.
Write the App Plan, Change Plan or Cleanup Plan, the GAP register and the proposed app documentation changes.
Route approved platform and contract gaps that require core-owned changes to `showcase-rubric` core requests, keeping the GAP ID as the reference; approved host work uses `showcase-host-manager`.
Stop and ask for confirmation before editing files unless the task is on the fast path.

## 4. Implement after confirmation

1. Write or update `configuration/apps/<slug>/app.json` and the app document.
2. Use `domain-manager` for project/domain/group records, ownership tags, CODEOWNERS and launch gates.
3. Use `access-manager` for approved access policies and, only when explicitly approved, identity fixture or role changes.
4. Use `interop-manager` for message types, payloads, validators, catalog metadata and docs.
5. Use `mock-services-manager` for services and `createSharedConfig()` registration.
6. Use `widget-kit-manager` for shared components, toolkits and `sharedPackages` records.
7. Use `widget-manager` for widget remotes, metadata, workbench wiring, stories and local manifest sync.
8. Use `state-management` for state ownership and persistence changes.
9. Use `chart-manager`, `ds-manager` and `styling-manager` where the implementation touches charts, design system UI or styling.
10. Update docs indexes, READMEs and ADRs with `doc-manager`, `readme-manager` and `adr-creator`.
11. Reset local backend state with `POST /api/dev/reset` or by deleting `tmp/local-backend/state.json` and restarting the backend when seeds, policies, fixtures or widget inventory changed.

## 5. Cleanup and retirement

Use `references/cleanup-and-retirement.md` and `configuration/docs/widget-lifecycle.md`.
Do not remove or rename stable IDs, placements, widget types or wire values without the lifecycle, migration and compatibility steps.
Remember that removing `widgetTypes` from a seed does not remove existing per-user placements.

## 6. Validate

Run only the checks the change type needs, and report anything not run:

```sh
npx nx run projects:sync-codeowners
npx nx run projects:check
npx nx run projects:test
npx nx run ports:check
npm run test:tools
npm run docs:check
npx nx run local-backend:test
npx nx run local-widget-host:sync-manifest
npx nx run interop:check-docs
npx nx run releases:check
```

Use `npm run test:e2e:plan` or `npm run test:e2e:affected` for registry-driven E2E selection, run targeted widget or showcase lint/build commands, run widget-local E2E where present, and run `npm run stop:local` before showcase Playwright runs when backend code, seeds, fixtures or widget inventory changed.
Reset local backend state after seed, policy or fixture changes.
Follow `AGENTS.md` and `ports:check` for devcontainer and port changes.

Check before reporting:

1. App seed and app document are updated consistently.
2. Every changed workspace uses stable keys and valid `widgetTypes` entries.
3. Widgets, shared components, services and messages follow their owning rules and ownership boundaries.
4. Access policies and identity changes follow `access-manager`.
5. GAPs are recorded with owners and explicit confirmation status.
6. Validation run covers the touched areas, and unverified checks are named.

Run `showcase-rubric` on the completed app or workspace change and include its scorecard, blockers and owner or core requests in the report.

## 7. Report

- Task mode, decision summary and scope.
- App and workspace changes with paths.
- Widgets reused, created, changed, moved or retired.
- Shared components and services added or extended.
- Interop contracts and channel decisions.
- Permission model decisions and identity or action-level gaps.
- Placement, state, migration and cleanup impact.
- App documentation and docs index updates.
- GAP register status.
- Validation commands run and anything unverified or waiting for confirmation.
