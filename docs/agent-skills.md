# Agent Skills

This document catalogues the repository agent skills, explains how they relate to `AGENTS.md`, instructions, docs and ADRs, and routes common work to the right skill.
Skills live under `.agents/skills/<name>/SKILL.md` and `.github/skills` is a symlink to `.agents/skills`, so edit only the `.agents` path.
Load a skill with the `skill` tool before editing code or docs; do not read `.agents/skills/*/SKILL.md` directly when the tool is available.
Each skill keeps its main instructions in `SKILL.md` and offloads bulky or situational detail to `references/` or `templates/`, which are read only when the skill index says they apply.
Skills orchestrate by name and keep authoritative rules in the existing docs, instructions, ADRs and owner skills rather than duplicating them.

## Guidance layers

| Layer | Location | Purpose | Read or load when |
| --- | --- | --- | --- |
| Always-on guidance | `AGENTS.md` | Repository-wide rules, ownership, validation expectations and topic routing. | Always. |
| Scoped technical instructions | `.github/instructions/*.md` | Technology and concern rules for Angular, Nx, styling, mobile, Storybook, charts, dates, interop and test IDs. | When the matching technology or concern is touched. |
| Agent skills | `.agents/skills/` | Task procedures, owner boundaries, checklists, references and templates. | Before editing the matching task area; named skill owners are loaded with the `skill` tool. |
| Documentation | `docs/`, package and group `docs/` | Current contracts, behavior, placement rules and procedures. | Per the nearest docs index and its `Read when` entries. |
| Architecture decisions | `docs/adr/` | Accepted decisions, rejected alternatives and consequences. | Before changing or questioning a decision covered by an accepted ADR. |

## Skill catalogue

The table lists every skill under `.agents/skills/`; update it when a skill is added, renamed or removed.
Skills marked as meta-skills change the agent guidance or workflow itself rather than application code.

| Skill | What it does | Use when | Notes |
| --- | --- | --- | --- |
| `access-manager` | Owns access levels, access policies, personas, groups, teams, roles, capabilities, session access decisions, access admin UI and backend enforcement. | Adding or changing roles, groups, personas, capabilities, visibility, read-only or locked behavior, access policies or permission tests. | Backend decisions stay authoritative; UI filtering is not a security boundary. |
| `adr-creator` | Creates numbered Architecture Decision Records with context, decision, rejected alternatives, consequences and references, and updates ADR indexes. | Recording a significant design, tooling, ownership or process decision. | Follows the existing `docs/adr/` format and never supersedes silently. |
| `ag-dev` | Provides current AG Grid, AG Charts and AG Studio API guidance grounded in the installed versions. | Before writing, changing, debugging or planning AG Grid, AG Charts or AG Studio code. | Externally sourced skill tracked in `skills-lock.json`. |
| `agent-efficiency-audit` | Audits and repairs the agent setup after `dotfiles agent`, covering routing, docs indexes, ADR access, skill discovery and terminal conventions. | After `dotfiles agent`, onboarding a repository or diagnosing why agents miss docs, ADRs or skills. | Meta-skill; does not edit application source. |
| `app-creator` | Composes showcase apps and workspaces, selects widgets, plans layout and permissions, defines interop contracts, updates app docs, records GAPs, generates local showcase review mockups under `/demo` and implements approved mockups. | Creating or changing apps, workspaces, widget composition, app permissions, porting external workflows, generating or iterating on review mockups, or implementing an approved mockup. | Plans and app seeds; delegates implementation to owner skills. Local mockups under `/demo` are gitignored, uncommitted and never implementation source. |
| `chart-manager` | Owns widget charts built with Highcharts and `@widget-kit/chart`, including theme, options, modules, credits, DateService axes, state and validation. | Adding or changing widget charts, chart options, theming, chart state or chart tests. | Treats Highcharts console errors and warnings as failures. |
| `doc-manager` | Creates, edits, indexes and prunes repository, package and group docs and maintains `docs/index.md` hierarchies and links. | Writing or editing docs, splitting or removing documents, or repairing docs indexes. | Follows the docs index hierarchy and `Read when` format. |
| `domain-manager` | Owns domains, project records, ownership tags, app fixtures, generated CODEOWNERS, launch gates and pilot measurements. | Registering, changing, transferring or validating domains, projects, ownership or CODEOWNERS. | Validates with `projects:check`. |
| `ds-manager` | Creates and refactors design system components and libraries under `libs/design-system` with tokens, density, responsive, Storybook and dependency rules. | Adding, changing, moving or removing design system components or packages. | Reads `docs/design-system.md` first for the package map and dependency direction. |
| `instructions-writer` | Writes and tightens agent instruction prose in `AGENTS.md`, `.github/instructions/`, `copilot-instructions` and skill bodies. | Drafting, editing, trimming or reviewing agent-facing guidance. | Keeps only behavior-changing, specific and testable guidance. |
| `interop-manager` | Owns `@interop/interop`, cross-widget messages, app channels, subscriptions, host command contracts and catalog documentation. | Adding or changing messages, payloads, channels, host commands, catalog docs or `libs/interop`. | Host-side adapter and host UI behavior coordinate with `showcase-host-manager`. |
| `local-development` | Starts and verifies the local backend, widget gateway, selected widget dev servers and Showcase, and recommends local testing commands. | Running Showcase locally or asking how to test a widget, app or showcase change. | Reports local URLs, logs, readiness and how to reuse or stop servers. |
| `mock-services-manager` | Creates and validates mock service libraries under `libs/*-service` with cold Observables, 1 to 3 second latency, fixtures and singleton registration. | Adding, changing, moving or removing mock services, timing or service wiring. | Components never inject `HttpClient` directly. |
| `pr-helper` | Drafts concise pull request descriptions from a PR or branch diff in the required summary and detailed changes format. | Asked to draft or improve a pull request description. | Evidence-based with a fixed two-section format. |
| `readme-manager` | Creates and edits repository and package READMEs with a summary, nearest docs index pointer and run commands. | Writing, editing or updating a README. | Non-project group folders never receive READMEs. |
| `release-manager` | Explains and triggers deployment, CI and release workflows, checks descriptors, pointers, compatibility and launch gates, and reports evidence. | Deploying Showcase, Storybook or widgets, publishing or promoting releases, rolling back or answering release questions. | Uses the `gh` CLI and respects production launch gates. |
| `setup-e2e-tests` | Scaffolds or initializes Playwright end-to-end tests with a page-object-model layout and root or widget-local conventions. | Adding, scaffolding or initializing E2E or Playwright tests. | Widget-local suites follow the direct Playwright pattern in `docs/testing.md`. |
| `showcase-host-manager` | Owns core-team implementation of `apps/showcase` host shell, chrome, routing, runtime, catalogue loading, host command handlers, notifications and widget dialog host. | Implementing an approved core request, platform GAP or host behavior change. | Core-only; non-core teams raise core requests through `showcase-rubric`; delegates contracts, access, state, widgets, apps, styling and docs. |
| `showcase-rubric` | Audits completed changes against architecture and definition-of-done rules, scores 12 dimensions out of 10, flags duplication and bespoke logic, and drafts core or owner requests. | At end of development, before a pull request, when reviewing conformance or deciding whether a capability belongs in core. | Report-only; fixes delegate to owner skills; core requests route host work to `showcase-host-manager`. |
| `skill-writer` | Creates, edits, splits and deletes skills, inventorying the existing set first and applying the skill format and progressive disclosure. | Writing, changing, reviewing or deleting an agent skill. | Decides placement before writing content. |
| `state-management` | Designs and changes state ownership, signals, stores, resources, persistence and the host-widget contract across showcase and widget remotes. | Adding or changing state, stores, services, persistence, async loading state or cross-remote state. | Uses `state/` folders and backend persistence; no NgRx or `localStorage` for application state. |
| `styling-manager` | Owns the shared SCSS layer, `@design-system/styles`, token-only styling, Sass module rules, mobile and touch helpers and visual verification. | Adding, changing, reviewing or migrating SCSS, mixins, breakpoints, touch rules or shared styles. | Defers component APIs and tokens to `ds-manager`. |
| `widget-kit-manager` | Creates, moves and refactors shared widget components under `libs/widget-kit` with explicit inputs, slots, domain services and `sharedPackages` records. | A component is duplicated or shared by widgets, promoting a widget-local component, or choosing shared component placement. | Keeps widget remotes decoupled; never import one widget from another. |
| `widget-manager` | Creates and changes Module Federation widget remotes under `apps/widgets/<domain>/<widget-group>/<widget>`, including metadata, workbench registration, state, stories and validation. | Creating, editing, moving, renaming or refactoring a widget remote or workbench widget behavior. | Host shell and runtime belong to `showcase-host-manager`; shared components belong to `widget-kit-manager`. |

## Common task routing

| Work | Start with | Supporting owners |
| --- | --- | --- |
| Create or change an app or workspace | `app-creator` | `access-manager`, `interop-manager`, `state-management`, `doc-manager` |
| Generate or implement a local showcase review mockup | `app-creator` | `widget-manager`, `mock-services-manager`, `styling-manager`, `showcase-rubric` for implementation and review |
| Create or change a widget remote | `widget-manager` | `chart-manager`, `widget-kit-manager`, `styling-manager`, `state-management` |
| Share a component across widgets | `widget-kit-manager` | `ds-manager` for generic UI, `styling-manager` for shared styles |
| Add or change a design system component | `ds-manager` | `styling-manager`, `widget-manager` for consumer verification |
| Add or change a service library | `mock-services-manager` | `state-management`, `app-creator` |
| Add or change interop messages, channels or host commands | `interop-manager` | `showcase-host-manager` for host-side behavior, `widget-manager` for widget usage |
| Change state, stores or persistence | `state-management` | `app-creator`, `access-manager`, owning feature skill |
| Change access, personas, roles or capabilities | `access-manager` | `domain-manager`, `app-creator`, `showcase-host-manager` for host UI |
| Change SCSS or visual styling | `styling-manager` | `ds-manager`, `widget-manager`, owning feature skill |
| Change widget charts | `chart-manager` | `widget-manager`, `state-management` |
| Work with AG Grid, AG Charts or AG Studio | `ag-dev` | `chart-manager`, `widget-manager`, `widget-kit-manager` |
| Change the Showcase host | `showcase-host-manager` | `interop-manager`, `access-manager`, `state-management`, `widget-manager`, `doc-manager` |
| Register or transfer projects, domains or ownership | `domain-manager` | `app-creator`, `doc-manager` |
| Update documentation or docs indexes | `doc-manager` | `readme-manager` for READMEs, `adr-creator` for ADRs |
| Run or test Showcase locally | `local-development` | `setup-e2e-tests` for new Playwright suites |
| Deploy, release or roll back | `release-manager` | `domain-manager`, `widget-manager` |
| Audit finished work or prepare a core request | `showcase-rubric` | `showcase-host-manager` for approved host work, owning skills for fixes |
| Add or change a skill or agent instruction | `skill-writer` | `instructions-writer` for prose, `doc-manager` for docs indexes |

## End-of-development conformance flow

1. Implement and validate the change with the owning skills for the touched app, workspace, widget, shared package, service, tooling or host area.
2. Load `showcase-rubric` before reporting completion or opening a pull request.
3. `showcase-rubric` classifies path ownership, runs cheap checks, inspects duplication and bespoke logic, scores every applicable dimension and reports findings.
4. Non-core teams keep edits inside paths their project or team owns.
   Changes needed in core-owned paths become core requests instead of direct edits.
5. Core requests must be reasonable, scalable and unique, with evidence of existing showcase capabilities checked.
   Host implementation uses `showcase-host-manager`; contract, access, state and design-system changes use their owner skills.
6. The report is advisory and report-only by default; fixes are delegated to the named owner skills after confirmation.

## Local review mockups

`app-creator` generates single-file showcase review mockups under the gitignored `/demo` folder for feedback with non-technical reviewers.
A mockup folder contains `index.html` as the editable draft, `generated.html` as the untouched generated baseline and `handoff.md` as the readable brief, with the canonical brief embedded in the HTML.
Mockups are not committed or indexed, committed docs or code never link to or depend on `/demo` files, and mockups are approval artifacts and acceptance references, never implementation source.
Implement an approved mockup through `app-creator`, which re-runs planning and confirmation, implements with the owning skills and is audited by `showcase-rubric` on the resulting showcase change.

## Skill mechanics and maintenance

- Load matching skills with the `skill` tool before editing code or docs; each description states what the skill does and when to trigger it.
- Read a skill's `references/` and `templates/` only when its index or steps say they apply; do not load all supporting files up front.
- Skills delegate to other skills by name instead of copying their rules; each concern has one owner skill and one authoritative doc or instruction.
- `.github/skills` is a symlink to `.agents/skills`; never edit or duplicate files under `.github/skills` directly.
- `ag-dev` is an external skill tracked in `skills-lock.json`; the remaining skills are authored in `.agents/skills/`.
- Use `skill-writer` before creating, changing, splitting or deleting a skill, and `instructions-writer` for wording changes in `AGENTS.md`, `.github/instructions/` and skill bodies.
- When adding or renaming a skill, update the `AGENTS.md` topic table, this document and the nearest docs index if a document changes.
- After docs or index changes, run `npm run docs:check`.
- Use `agent-efficiency-audit` after agent setup changes or when checking routing, docs indexes, ADR access and skill discovery.
