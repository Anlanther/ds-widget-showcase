---
name: showcase-host-manager
description: Owns core-team implementation of changes in the apps/showcase host package, including host shell, global chrome, routing and tabs, runtime configuration, catalogue and remote loading integration, host command handlers, notifications, widget dialog host and host-wide features. Use for approved core requests, platform GAPs or host changes that alter showcase behavior. Delegates contracts, access, state, widgets, apps, styling and docs to their owning skills. Non-core teams raise core requests through showcase-rubric instead of editing apps/showcase.
---

# Showcase Host Manager

This skill owns core-side changes to the `apps/showcase` host package and host-wide features.
The guiding principle is that the host owns the shell, global chrome, session and access presentation, host commands, loading and global UX, while specialist skills own their contracts and implementation patterns.

Non-core teams do not edit `apps/showcase`; they raise core requests through `showcase-rubric`.
This skill implements approved core requests and GAPs after approval.
`showcase-rubric` owns end-of-work conformance scoring and request drafting.

Widget remotes, widget metadata, workbench registration and per-widget workbench presentation belong to `widget-manager`.
Host command, message and channel contracts belong to `interop-manager`.
Access and authentication behavior belongs to `access-manager`.
State patterns and persistence belong to `state-management`.
App and workspace composition belongs to `app-creator`.
Design system primitives belong to `ds-manager`, and shared styling rules belong to `styling-manager`.
Docs, READMEs and ADRs belong to `doc-manager`, `readme-manager` and `adr-creator`.

Read `AGENTS.md` and `.github/instructions/angular-instructions.md` first.
Read `.github/instructions/mobile-instructions.md` for responsive or touch changes, `.github/instructions/styling-instructions.md` for SCSS changes, `.github/instructions/dates-instructions.md` for date or time behavior, and `.github/instructions/test-ids-instructions.md` for `data-test` changes.
Read `docs/platform-architecture.md`, `docs/repository-structure.md`, `apps/showcase/README.md`, `apps/showcase/docs/index.md` and `apps/showcase/docs/showcase-project.md` before changing host architecture or key paths.
Open the matching ADR in `docs/adr/` through the ADR group in `docs/index.md` before changing a decision that an accepted ADR covers.
Every path is relative to the project root.

## Index

Read only the files a step needs.

| File                                       | Read when                                                                                                                                                     |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `references/shell-and-apps.md`             | Changing shell, tabs, routes, top bar, app catalog pages, app management, my apps, lifecycle or access host features, or global chrome.                       |
| `references/runtime-and-remote-loading.md` | Changing startup, runtime configuration, manifest or deployed catalogue discovery, remote registration, widget catalogue loading or loading and error states. |
| `references/host-commands-and-dialogs.md`  | Changing `ShowcaseHostBridge`, host commands, navigation lock, notifications, widget dialogs or the access admin bridge.                                      |
| `references/host-state-and-access.md`      | Adding or changing host state, persistence, preferences, access gating or catalog state wiring.                                                               |
| `references/component-stories.md`          | Adding or updating showcase component Storybook stories, fixtures, providers, spies, or story exemptions.                                                     |
| `templates/host-change-plan.md`            | Planning any host change before implementation.                                                                                                               |

## Ownership boundary

| Concern                                                                                                                          | Owner skill                                    | `showcase-host-manager` role                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Host shell, global chrome, routing, tabs, top bar, notifications, app pages, runtime startup, catalogue loading and host-wide UI | `showcase-host-manager`                        | Owns implementation                                                                               |
| Widget remotes, widget metadata, workbench registration, per-widget workbench presentation and widget frame contract             | `widget-manager`                               | Coordinates host-side changes and consumes the widget contract                                    |
| Interop library, message catalog, channels, `HostCommandService`, command payloads and shared interop docs                       | `interop-manager`                              | Implements `ShowcaseHostBridge` and host command behavior; does not change shared contracts alone |
| Access model, auth, session, policies, roles, capabilities, access admin and backend enforcement                                 | `access-manager`                               | Integrates host guards, gating and admin surfaces                                                 |
| State ownership, stores, signals, persistence, backend sync and widget state contract                                            | `state-management`                             | Implements host feature wiring using those patterns                                               |
| App and workspace composition, seeds, permission matrix and GAP register                                                         | `app-creator`                                  | Implements host behavior for catalog and workspace records; does not hand-edit seeds              |
| Design system primitives, tokens and component APIs                                                                              | `ds-manager`                                   | Consumes primitives; raises new generic components                                                |
| Shared SCSS, mixins and styling conventions                                                                                      | `styling-manager`                              | Applies host styles; delegates shared style changes                                               |
| Release model, deployment workflows and host profile                                                                             | `release-manager`                              | Reports host runtime or compatibility impact                                                      |
| Docs, READMEs and ADRs                                                                                                           | `doc-manager`, `readme-manager`, `adr-creator` | Supplies host changes and facts                                                                   |

## 1. Confirm the request and authority

1. Read the approved core request, GAP or user request and record its reference.
2. If no approved need exists, stop and route to `app-creator` gap analysis and `showcase-rubric`; do not implement unrequested host behavior.
3. Confirm the change is core-owned and not owned by a widget, service, design system or shared library skill.
4. Check accepted ADRs and current host docs for constraints before planning.

## 2. Classify the host surface

Choose the primary surface and open its reference:

- Shell, tabs, routes, top bar, app catalog pages, app management, my apps, lifecycle or access host features and global chrome: `references/shell-and-apps.md`.
- Host startup, runtime configuration, manifest or deployed catalogue discovery, remote registration, widget catalogue loading or loading and error states: `references/runtime-and-remote-loading.md`.
- `ShowcaseHostBridge`, host commands, navigation lock, notifications, widget dialogs or access admin bridge: `references/host-commands-and-dialogs.md`.
- Host state, persistence, preferences, access gating, catalog state wiring or host-side access and session behavior: `references/host-state-and-access.md`.

Record owner-skill handoffs from the boundary table in this skill.
If a change touches workbench widget behavior under `apps/showcase/src/app/features/workbench`, coordinate with `widget-manager`; keep widget remotes, metadata and per-widget presentation there.

## 3. Plan the host change

Open `templates/host-change-plan.md` and fill it before editing.
Include the request reference, host surface, contracts, state and persistence impact, access decisions, app or workspace catalog impact, UI, accessibility, mobile and theme impact, tests, docs, ADR and rollout or compatibility impact.
Identify every owning skill that must be involved before editing shared contracts or adjacent code.
Ask before expanding scope beyond the approved request.

## 4. Implement host-side changes

- Keep host code in `apps/showcase/src/app/core/`, `src/app/shell/` and `src/app/features/` following existing feature and state placement.
- Do not import widget remote source, add static widget kinds or mappings, or add business widget logic to the host.
- Use design system primitives, design tokens and shared SCSS mixins; route new generic UI to `ds-manager` and shared styling changes to `styling-manager`.
- Use typed host commands and interop contracts; change shared contracts in `@interop/interop` with `interop-manager`, then implement the host handler and host behavior here.
- Use `access-manager` patterns for capabilities, auth, session, policies, read-only, hidden and locked states, widget feature permissions, and admin access UI; never gate on hardcoded role or group names.
- Compute widget feature access in `AccessService.widgetFeatureAccess()` from session widget feature decisions and widget access level, pass it through workspace slots, remote widgets, and widget dialogs, and edit widget feature policies in the access editor dialog.
- Use `state-management` patterns for stores, signals, resources, persistence, backend sync, cleanup and logout reset.
- Use `DateService` for all date and time behavior and `data-test` for new interactive surfaces.
- Add or update the colocated `<component>.stories.ts` for every new or changed showcase component, or record an eligible exemption in `tools/storybook-docs/rules/component-story-exemptions.mjs`; follow `references/component-stories.md` and ADR 0026.
- Preserve stable app IDs, workspace keys, placement IDs, routes, storage keys and backend revision checks.
- Keep runtime configuration keys, manifest and catalogue loading, origin restrictions and revision pinning compatible; do not hand-edit generated files.
- Coordinate app and workspace definitions with `app-creator` and widget contract or workbench presentation changes with `widget-manager`.

## 5. Update docs and decisions

Update the matching host docs under `apps/showcase/docs/` with `doc-manager`, including `apps/showcase/docs/index.md` when documents change.
Update `apps/showcase/README.md` with `readme-manager` when commands, runtime configuration or package usage change.
Record a new architecture decision with `adr-creator` when the change alters a contract, ownership boundary, persistence model, security behavior or host architecture rather than silently contradicting an existing ADR.
Update `AGENTS.md` or related skills only when host conventions or boundaries change.

## 6. Validate

Run the checks that match the change, using non-interactive Nx flags:

```sh
npx nx run-many -t lint -p showcase --skip-nx-cache
npx nx run-many -t build -p showcase --skip-nx-cache
npm run storybook:docs:check
npm run test:tools
npm run docs:check
```

Run `npx nx run design-system:build-storybook` and `npm run test:deploy-storybook` when component stories, story fixtures/providers or Storybook configuration changed.

Run `npx nx run interop:check-docs` when host commands, messages or channel docs change.
Run `npx nx run projects:check` when app seeds, project records, ownership tags or shared package records change.
Run `npx nx run local-backend:test` when backend fixtures or policies change.
Use `npm run test:e2e:plan` to find affected suites and run targeted root Playwright specs from `docs/testing.md`.
Run `npm run test:visual` for visual changes and update snapshots only for reviewed intentional differences with `npm run test:visual:update`.
Run `npm run stop:local` before showcase Playwright runs when backend code, seeds, release fixtures or widget inventory changed, and reset local state after seed, policy or fixture changes.
Run `showcase-rubric` at the end of the change and include its scores, blockers and requests in the report.

Check before reporting:

1. The approved request or GAP is satisfied and scope is unchanged.
2. Host shell, runtime, catalogue and loading behavior remain within the host boundary.
3. Access decisions are backend-computed and no hardcoded role or group names were introduced.
4. State, persistence, cleanup and logout reset are intentional.
5. Host commands, contracts and docs agree.
6. The required checks ran or unverified checks are named.

## 7. Report

- Request or GAP reference and approval status.
- Host surface and files changed.
- Contracts, host commands or metadata changed, and owner skills coordinated.
- State, persistence, access, UI, mobile and accessibility decisions.
- Docs, README and ADR updates.
- Validation commands run, results and skipped checks.
- Rubric score summary and any new core requests or follow-ups.
