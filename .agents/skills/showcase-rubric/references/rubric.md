# Showcase Rubric Rules

Use this rubric for every `showcase-rubric` audit.
Each rule has a stable ID, severity, authority, enforcement type and fix owner.
Authorities are the source of truth; cite them in findings instead of restating their long-form rules.
Mark a rule N/A when its condition cannot occur in the scope and state why.

| Column | Meaning |
| --- | --- |
| Rule ID | Stable finding reference, for example `CORE-1`. |
| Severity | `Blocker`, `Warning` or `Suggestion`; see `references/scoring.md`. |
| Authority | The document, instruction, ADR or skill owning the rule. |
| Enforcement | `Automated`, `Heuristic`, `Judgement` or a combination. |
| Owner skill | The skill that fixes or coordinates the finding. |

## 1. Core boundary and ownership

| Rule ID | Rule | Severity | Authority | Enforcement | Owner skill |
| --- | --- | --- | --- | --- | --- |
| CORE-1 | Non-core edits stay inside paths owned by the developer's project or team; `apps/showcase`, core libraries and contracts, `tools/`, root docs, `.github/` and other projects' paths are off-limits unless their team is the CODEOWNER. | Blocker | `docs/team-boundaries.md`, `configuration/docs/domain-ownership.md`, `.github/CODEOWNERS` | Automated diff against CODEOWNERS and project records, plus judgement | `domain-manager`, core review |
| CORE-2 | A missing host or platform capability is captured as a core request instead of being patched into showcase or hidden in a local workaround. | Warning | `docs/platform-architecture.md`, `docs/team-boundaries.md`, `app-creator` GAP register | Judgement | `app-creator`, `showcase-host-manager`, relevant platform owner |
| CORE-3 | Project record, domain group, lifecycle record with review date, matching `project:<id>` and `domain:<id>` tags, `sharedPackages` records and `e2eSuites` registration exist and match. | Blocker | `configuration/docs/domain-ownership.md`, `configuration/docs/widget-onboarding.md`, ADR 0005, ADR 0008 | Automated: `projects:check` | `domain-manager`, `widget-manager` |
| CORE-4 | Generated files such as CODEOWNERS and the local development manifest are produced by commands, ports come from the shared inventory, and browser-facing ports update `forwardPorts`. | Warning | `configuration/docs/widget-onboarding.md`, `configuration/docs/domain-onboarding.md`, `AGENTS.md` | Automated: `ports:check` and generated-file diffs, plus judgement | `domain-manager`, `widget-manager` |

## 2. Placement and architecture

| Rule ID | Rule | Severity | Authority | Enforcement | Owner skill |
| --- | --- | --- | --- | --- | --- |
| PLACE-1 | Widget remotes live at `apps/widgets/<domain>/<widget-group>/<widget>` with the group registered and stable Nx project name, widget type, container, port and build output path. | Blocker | `docs/repository-structure.md`, `configuration/docs/widget-onboarding.md`, ADR 0005 | Automated: `projects:check`, `ports:check` | `widget-manager`, `domain-manager` |
| PLACE-2 | Components are placed by reuse scope: widget-local `src/app/components/<child>`, shared widget components `libs/widget-kit/<family>`, generic UI and tokens in `libs/design-system`, host chrome in `libs/widget-frame`; no component copied from another widget. | Warning | `docs/design-system.md`, `docs/shared-widget-components.md`, `app-creator` shared-components reference | Judgement plus ESLint boundaries | `widget-kit-manager`, `ds-manager` |
| PLACE-3 | Domain data access lives in `libs/<domain>-service` with typed contracts; no HTTP calls in widget components; mocks follow the shared 1 to 3 second fixture rules. | Warning | `docs/repository-structure.md`, `mock-services-manager` | Judgement | `mock-services-manager`, `app-creator` |
| PLACE-4 | Utils and constants live in `src/app/utils/*.utils.ts` and `src/app/constants/*.constants.ts` by concept; shared contracts stay in shared libs and remain framework-agnostic. | Suggestion | `widget-manager`, `interop-manager`, `docs/repository-structure.md` | Judgement | `widget-manager`, `interop-manager`, `state-management` |
| PLACE-5 | Dependency direction holds: no widget-to-widget imports, no static widget imports in showcase, new dependencies are justified and placed in the correct layer, and workspace tags stay aligned. | Blocker | `eslint.config.mjs`, `docs/repository-structure.md`, `docs/design-system-development.md`, ADR 0002, ADR 0003 | Automated: ESLint `enforce-module-boundaries` | `widget-manager`, `app-creator` |

## 3. App and workspace composition

| Rule ID | Rule | Severity | Authority | Enforcement | Owner skill |
| --- | --- | --- | --- | --- | --- |
| COMPOSE-1 | App seeds and workspaces keep stable slugs, workspace keys, placement IDs, `widgetTypes` order, `layoutMode` and default sizes; changed or removed placements preserve persisted state impact. | Warning | `app-creator` `layout-rules` and `change-and-impact` references, `docs/platform-architecture.md` | Automated: `projects:check` for seeds, plus judgement | `app-creator`, `state-management` |
| COMPOSE-2 | Widget selection reuses existing compatible widgets or specifies new ones with matching metadata and capabilities; permissions map to access policies, personas and capabilities; unsupported behavior is recorded as a GAP. | Warning | `app-creator` `widget-selection`, `permissions-and-identity` and `gap-analysis` references, `access-manager` | Judgement plus `projects:check` | `app-creator`, `access-manager` |
| COMPOSE-3 | App docs, GAP register, app owner record and reviewed app fixtures are updated; local backend recipes and reset behavior are followed. | Warning | `app-creator` app-doc and gap-register templates, `configuration/docs/domain-ownership.md`, `configuration/docs/widget-onboarding.md` | Automated: `projects:check`, plus judgement | `app-creator`, `domain-manager`, `doc-manager` |

## 4. Widget contract, state and persistence

| Rule ID | Rule | Severity | Authority | Enforcement | Owner skill |
| --- | --- | --- | --- | --- | --- |
| STATE-1 | Widget exposes `./Widget` and `./Metadata`, takes the single content-only `host` input, renders inside `app-widget-content` and leaves `app-widget-frame` to the host; no shell, auth or routing changes. | Blocker | `docs/platform-architecture.md`, `configuration/docs/widget-onboarding.md`, ADR 0003 | Judgement plus lint and build | `widget-manager` |
| STATE-2 | Metadata keeps `hostContractRange`, `requiredSingletons`, `stateSchemaVersion`, `frame` defaults and valid `publishes` and `subscribes`; the lifecycle record is reviewed before release. | Blocker | `configuration/docs/widget-onboarding.md`, `libs/shared-state/docs/`, `projects:check` | Automated: `projects:check` | `widget-manager` |
| STATE-3 | Transient state stays in signals; persisted state uses `WidgetStateService` keyed by app, workspace and placement; schema changes bump `stateSchemaVersion`; unused persistence scaffolds are removed. | Warning | `docs/platform-architecture.md`, `configuration/docs/widget-onboarding.md`, `state-management` | Judgement | `state-management`, `widget-manager` |
| STATE-4 | Shared loading, unavailable, error and retry placeholders are used instead of bespoke placeholders. | Warning | `docs/loading-states.md`, `docs/platform-architecture.md` | Judgement | `widget-manager` |

## 5. Interop and host commands

| Rule ID | Rule | Severity | Authority | Enforcement | Owner skill |
| --- | --- | --- | --- | --- | --- |
| INTEROP-1 | Cross-widget messaging uses typed `@interop/interop` messages with versioned wire values and minimal identifier payloads; no DOM events or peer imports. | Blocker | `docs/platform-architecture.md`, `libs/interop/docs/message-catalog.md`, ADR 0003, `.github/instructions/interop-instructions.md` | Automated: `interop:check-docs`, plus judgement | `interop-manager` |
| INTEROP-2 | Host actions use `HostCommandType` and `HostCommandService`; dialogs use `widget.openDialog` with `widgetType`; no bespoke notifications, navigation or modal dialogs. | Warning | `apps/showcase/docs/host-commands.md`, `apps/showcase/docs/widget-dialogs.md`, ADR 0012 | Judgement plus heuristic search | `interop-manager`, `widget-manager`, `showcase-host-manager` |
| INTEROP-3 | Metadata `publishes` and `subscribes` match registered wire values; channels respect app scope and private workspace scope; sensitive data stays off shared channels. | Blocker | `docs/platform-architecture.md`, `libs/interop/docs/channels-and-messaging.md`, `libs/interop/docs/message-catalog.md` | Automated: `projects:check`, plus judgement | `interop-manager` |

## 6. Access and security

| Rule ID | Rule | Severity | Authority | Enforcement | Owner skill |
| --- | --- | --- | --- | --- | --- |
| ACCESS-1 | Access decisions come from backend or session services and capabilities; no hardcoded role, group, persona or team names; UI filtering is not a security boundary. | Blocker | `AGENTS.md`, `access-manager`, `apps/showcase/docs/auth-and-access.md`, ADR 0007, ADR 0014, ADR 0016 | Heuristic literal search plus judgement | `access-manager` |
| ACCESS-2 | Access rules, fixture identity and app policies stay in reviewed configuration and never expose secrets or sensitive fixtures; each subscriber checks access at its own backend. | Blocker | `apps/showcase/docs/access-rules.md`, `configuration/docs/domain-onboarding.md`, `docs/platform-architecture.md` | Judgement plus `projects:check` | `access-manager`, `domain-manager` |

## 7. Design system, styling, accessibility and mobile

| Rule ID | Rule | Severity | Authority | Enforcement | Owner skill |
| --- | --- | --- | --- | --- | --- |
| UI-1 | Reuse design system primitives, then widget-kit, then local components; generic primitives belong in the design system with stories. | Warning | `docs/design-system.md`, `ds-manager`, `widget-kit-manager` | Judgement plus catalog search | `ds-manager`, `widget-kit-manager` |
| UI-2 | Styles are token-driven, use shared SCSS mixins, avoid raw colors and spacing, respond to density and token libraries, and pass stylelint. | Warning | `.github/instructions/styling-instructions.md`, `styling-manager`, ADR 0002 | Automated: stylelint, plus judgement | `styling-manager` |
| UI-3 | Compact mobile and touch rules hold: full-width cards below `lg`, no hover-only controls, touch-sized inputs, wrapping toolbars and grids. | Warning | `.github/instructions/mobile-instructions.md`, `configuration/docs/widget-onboarding.md`, `apps/showcase/docs/workspace-compact-mobile.md`, ADR 0006 | Judgement plus visual and Storybook viewport checks | `widget-manager`, `styling-manager` |
| UI-4 | Accessibility and theming are verified: keyboard focus, accessible names, light and dark schemes, `sm`, `md` and `lg` density and every token library. | Warning | `configuration/docs/widget-onboarding.md`, `docs/design-system.md` | Judgement plus visual checks | `ds-manager`, `widget-manager` |

## 8. Documentation

| Rule ID | Rule | Severity | Authority | Enforcement | Owner skill |
| --- | --- | --- | --- | --- | --- |
| DOC-1 | Each widget, library or tool has a README and `docs/index.md` in the right hierarchy; every doc is indexed once with `Read when` triggers; group and root indexes are updated. | Warning | `AGENTS.md`, `doc-manager`, `readme-manager`, `tools/docs-check` rules, `configuration/docs/widget-onboarding.md` | Automated: `docs:check` | `doc-manager`, `readme-manager` |
| DOC-2 | Docs are current, present tense and self-contained; no change-history narration; links resolve; no package docs live in root or group docs folders. | Warning | `AGENTS.md`, `tools/docs-check`, `doc-manager` | Automated: `docs:check`, plus judgement | `doc-manager`, `readme-manager` |
| DOC-3 | Apps keep their persisted app doc and GAP register; new decisions become ADRs with index rows; accepted ADRs are not silently contradicted. | Warning | `app-creator` templates, `adr-creator`, `AGENTS.md` ADR rules, `docs/index.md` | Judgement plus `docs:check` | `doc-manager`, `adr-creator`, `app-creator` |

## 9. Storybook

| Rule ID | Rule | Severity | Authority | Enforcement | Owner skill |
| --- | --- | --- | --- | --- | --- |
| STORY-1 | Widget stories, mocks and `storybook/tsconfig.json` live under `storybook/`; Storybook imports stay out of runtime code; titles follow `Widgets/<Domain>/<Group>/<Widget Name>`. | Warning | `.github/instructions/storybook-instructions.md`, `docs/storybook.md`, ADR 0013 | Heuristic plus build-storybook | `widget-manager` |
| STORY-2 | Stories render the real widget through `@workspace/storybook` helpers and include a resizable frame story, `WindowFrame`, compact, collapsed, manageable and mobile viewports, `DialogContext` when relevant, and Actions-wired mocks. | Warning | `.github/instructions/storybook-instructions.md`, `docs/storybook.md`, `widget-manager` stories reference | Judgement plus Storybook checks | `widget-manager` |
| STORY-3 | Shared Storybook config stays intact: autodocs tags, no Compodoc, story globs and tsconfig includes updated for new roots, and `design-system:storybook`, `build-storybook` and `test:deploy-storybook` pass. | Warning | `.github/instructions/storybook-instructions.md`, `docs/storybook.md`, ADR 0013 | Automated commands plus judgement | `widget-manager`, `ds-manager` |
| STORY-4 | New design system components have the stories and docs required by `ds-manager`. | Warning | `ds-manager`, `docs/design-system.md` | Judgement plus build-storybook | `ds-manager` |
| STORY-5 | Publicly exported widget-kit components have colocated stories with `Widget Kit/` titles, required docs headings, state and mobile coverage, Actions spies, and passing `storybook:docs:check`; chart and grid stories follow their owning skills. | Warning | `.github/instructions/storybook-instructions.md`, `docs/storybook.md`, `widget-kit-manager` component stories reference | Automated: `storybook:docs:check`, plus build-storybook and judgement | `widget-kit-manager` |

## 10. Tests and validation evidence

| Rule ID | Rule | Severity | Authority | Enforcement | Owner skill |
| --- | --- | --- | --- | --- | --- |
| TEST-1 | New behavior has appropriate tests: widget-local Playwright when owned, root specs registered in `e2eSuites`, and the suite plan is run. | Warning | `docs/testing.md`, `configuration/docs/domain-ownership.md`, `AGENTS.md` | Automated: `test:e2e:plan`, `projects:check`, plus judgement | `widget-manager`, `setup-e2e-tests`, `domain-manager` |
| TEST-2 | Tests follow test-ID, page-object and state-reset conventions, avoid arbitrary waits, and treat console errors and warnings as failures. | Warning | `.github/instructions/test-ids-instructions.md`, `docs/testing.md`, `AGENTS.md` | Judgement plus heuristic search | `setup-e2e-tests`, `widget-manager` |
| TEST-3 | Required lint, build, docs, project, port, interop and Storybook checks actually ran and passed; skipped checks are listed with exact commands. | Warning | `AGENTS.md`, `widget-manager` validation steps, `configuration/docs/widget-onboarding.md` | Automated commands plus judgement | Owning skills |
| TEST-4 | Tooling changes include tests with `test:tools` and pass tool size limits; new dependencies are justified and placed in the right package. | Warning | `package.json`, tools READMEs, `AGENTS.md` | Automated: `test:tools`, `tool-conventions:check` | Owning tool skill, core review |

## 11. Reuse and bespoke logic

| Rule ID | Rule | Severity | Authority | Enforcement | Owner skill |
| --- | --- | --- | --- | --- | --- |
| REUSE-1 | Host concerns are not reimplemented: frame chrome, access checks, interop bus, routing, remote loading, catalog state, persistence, notifications, navigation lock or dialogs. | Warning; Blocker if it mutates shell or auth state | `docs/platform-architecture.md`, `app-creator` shared-components reference, `apps/showcase/docs/host-commands.md` | Heuristic search plus judgement | `app-creator`, `widget-manager`, `interop-manager`, `access-manager` |
| REUSE-2 | Existing shared components, services and utilities are reused before new code is written; near-duplicates are triaged as reuse, promote to widget-kit, or keep local with a one-line rationale. | Warning | `widget-kit-manager`, `ds-manager`, `configuration/docs/domain-ownership.md`, `docs/shared-widget-components.md` | Heuristic export inventory and similarity scan, plus judgement | `widget-kit-manager`, `ds-manager` |
| REUSE-3 | Date and time, formatting, mocking, constants, message strings and styles are not duplicated; `DateService` and shared helpers are used. | Warning | `AGENTS.md`, `.github/instructions/dates-instructions.md`, `mock-services-manager`, `.github/instructions/styling-instructions.md` | Automated date ESLint rules and stylelint, plus judgement | Owning skills |
| REUSE-4 | Bespoke logic is either justified as project-local or captured as a reusable proposal; platform patterns are not bypassed silently. | Suggestion | `app-creator` GAP register, `docs/platform-architecture.md` | Judgement | `app-creator` |

## 12. Cleanup and hygiene

| Rule ID | Rule | Severity | Authority | Enforcement | Owner skill |
| --- | --- | --- | --- | --- | --- |
| HYGIENE-1 | Generator scaffolds are removed or intentionally retained; no dead code, unused exports or leftover TODOs; large unfocused files are split. | Suggestion | `widget-manager`, `configuration/docs/widget-onboarding.md`, `AGENTS.md` | Judgement plus lint | `widget-manager` |
| HYGIENE-2 | Generated and auto-generated files such as CODEOWNERS, the development manifest and `CHANGELOG.md` are regenerated, not hand-edited; no build output is committed. | Warning | `AGENTS.md`, `configuration/docs/domain-ownership.md`, `configuration/docs/widget-onboarding.md` | Automated diff checks plus judgement | `domain-manager` |
| HYGIENE-3 | Renames and removals update docs indexes, README pointers, shared package and lifecycle records, and orphaned rows or stale references are removed. | Warning | `doc-manager`, `domain-manager`, `configuration/docs/widget-lifecycle.md` | Automated: `docs:check`, `projects:check`, plus judgement | `doc-manager`, `domain-manager` |
