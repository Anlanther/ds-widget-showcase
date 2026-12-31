# Domain, Project and Ownership Model

Showcase is structured around cross-domain research workflows.
A researcher can compose any compatible widgets they are authorised to use, regardless of which domain builds them or which team maintains them.

## Ownership model

The core concepts and runtime model live in [platform-architecture.md](../../docs/platform-architecture.md#core-concepts).
The core team owns common contracts, generators, checks and the Showcase host.
Project maintainers own their widget remotes, domain service libraries, app definitions and release evidence, and transfers change owners without changing widget IDs, workspace references, catalogue URLs or asset namespaces.
Domain and project labels never grant permissions or restrict widget placement.
The domain list and domain descriptions live in [domain-taxonomy.md](./domain-taxonomy.md).

## Registered projects

Project records live in `configuration/projects/<project-id>.json` and are validated by `npx nx run projects:check`.
Each record declares `schemaVersion`, a stable `projectId`, its `domainId`, maintainers, reviewers, supported environments, per-environment release approvers, structured `e2eSuites`, a support runbook and optional `sharedPackages` records for shared widget-kit packages.
Each `e2eSuites` entry declares `suiteId`, `specs`, `config` (`root`, `release`, `deployment` or `storybook`), `tier` (`impacted`, `visual`, `release` or `nightly`) and optional `integration: true` for suites that must appear in release evidence.
The registry check validates that every root spec is assigned to at least one suite, that shared suite descriptors match, and that every suite is valid.
Production approval is never implicit: an environment listed in `supportedEnvironments` must declare explicit approver teams in `releaseApprovers`.
Those approver teams authorize environment pointer promotion and rollback through the release model in [widget-release-model.md](./widget-release-model.md).

| Project ID              | Domain                 | Maintainer team             | Owned artefacts                                                                                                                                     |
| ----------------------- | ---------------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `showcase-examples`     | `core`                 | `team-core`                 | Core example widgets, generic toolkits, showcase host samples, and the seeded demo apps (`interopability-test`, `console-lab`, `orders`, `ai-chat`) |
| `issuer-research`       | `investment-research`  | `team-investment-research`  | `security-search`, `credit-ratings` widgets, `@research-service/research-service` and shared `@widget-kit/instrument`                               |
| `portfolio-exposure`    | `portfolio-management` | `team-portfolio-management` | `portfolio-exposure` widget and `@portfolio-service/portfolio-service`                                                                              |
| `order-execution`       | `trading-execution`    | `team-trading-execution`    | `order-blotter` widget, the seeded `trading-execution` app and `@order-service/order-service`                                                       |
| `research-task-routing` | `workflow-automation`  | `team-workflow-automation`  | Retained workflow project fixture with no widget remotes or release descriptors                                                                     |
| `client-reporting`      | `client-reporting`     | `team-client-reporting`     | Retained workflow project fixture with no widget remotes or release descriptors                                                                     |
| `operational-risk`      | `risk-management`      | `team-risk-management`      | Retained workflow project fixture with no widget remotes or release descriptors                                                                     |
| `regulatory-filings`    | `regulatory-reporting` | `team-regulatory-reporting` | Retained workflow project fixture with no widget remotes or release descriptors                                                                     |
| `finance-ledger`        | `finance-accounting`   | `team-finance-accounting`   | Retained workflow project fixture with no widget remotes or release descriptors                                                                     |
| `treasury-ops`          | `treasury-capital`     | `team-treasury-capital`     | Retained workflow project fixture with no widget remotes or release descriptors                                                                     |
| `people-rewards`        | `people-rewards`       | `team-people-rewards`       | Retained workflow project fixture with no widget remotes or release descriptors                                                                     |
| `employee-directory`    | `people-rewards`       | `team-people-rewards`       | `@user-directory-service/user-directory-service` for employee and team lookups, desk staffing views and reviewer discovery                          |
| `data-catalog`          | `data-governance`      | `team-data-governance`      | Retained workflow project fixture with no widget remotes or release descriptors                                                                     |
| `analytics-workbench`   | `analytics-reporting`  | `team-analytics-reporting`  | Retained workflow project fixture with no widget remotes or release descriptors                                                                     |

Team IDs in the registry are fixture identifiers for local validation; real deployments require environment approver mappings that resolve to real review teams.
Widget release registration and environment pointer promotion stay with each widget project's own maintainer and release teams.
See [domain-onboarding.md](./domain-onboarding.md) for placement rules and pending onboarding, and [launch-gates.md](./launch-gates.md) for the onboarding table and launch-gate policy.
Register, change and transfer records through the `domain-manager` skill.

## Shared packages

Every shared widget-kit package is recorded in its owning project's `sharedPackages` array, and `npx nx run projects:check` rejects any `libs/widget-kit/<family>` package that has no record.
Each record declares `package`, `path`, `maintainers`, `reviewers`, `supportedConsumers`, `compatibilityWindow`, `consumerValidation` and `consumerSuites`.
`maintainers` and `reviewers` identify the accountable teams, `supportedConsumers` lists registered project IDs that may consume the package across domains, `compatibilityWindow` states how long deprecated APIs remain supported, `consumerValidation` lists the build and other validation commands that must pass for supported consumers before a release, and `consumerSuites` lists the end-to-end specs owned by supported consumers that cover the package.
Shared package ownership is independent of who consumes the package: a shared package does not become core-owned simply because another domain imports it.
The registry check generates `/libs/widget-kit/<family>/` CODEOWNERS entries from the recorded maintainers and fails duplicate package names or paths, missing package manifests and unregistered supported consumers.

## Widget groups

Domains with widget remotes register controlled capability groups in `configuration/domains/<domain-id>.json`.
Each group declares a stable kebab-case ID, display name and description, and grouped widget remotes live under `apps/widgets/<domain>/<widget-group>/<widget>`.
Groups are a navigation taxonomy for large domains; they are not ownership records, permission boundaries or lifecycle states.
Use a stable business capability rather than a team, project or UI category, and do not split a domain only because it has many widgets.

## Ownership tags

Every widget remote carries exactly one canonical `project:<id>` tag and one `domain:<id>` tag alongside `scope:widgets` and `type:widget-remote`.
Domain-owned service libraries such as `libs/research-service`, `libs/portfolio-service`, `libs/order-service` and `libs/user-directory-service` carry the same pair.
`libs/instrument-service` and `libs/chat-service` are shared mock services without project ownership tags; move domain-specific fixtures into a domain service before assigning an owning project.
The tags classify ownership; they do not classify consumers and do not restrict which projects may use a widget in an app workspace.
Refer to another project's widgets in app definitions, never by adding a second owning project tag to a widget.
The registry check rejects missing, duplicate or mismatched ownership tags, unknown domains, duplicate project, widget type or container IDs, and widget remotes missing from the registry.

## CODEOWNERS and review

`.github/CODEOWNERS` is generated from `configuration/projects/*.json`, tagged project paths, shared package records and owned app folders.
Run `npx nx run projects:sync-codeowners` after changing the registry or app ownership and `npx nx run projects:check` to validate the committed file.
The generated file includes a core default, the `/configuration/apps/` fallback, one entry per reviewed `configuration/apps/<slug>/` folder owned by its app owner project, configuration project ownership and one entry per registered project path.

- Domain-only changes require the owning project's review and automated host compliance checks instead of blanket core approval.
- App owner teams review their reviewed app folders without gaining widget release rights.
- Changes to the host, shared contracts, dependency rules, launch gates, pilot measurements or deployment policy require core review and review from affected owners.
- Listing multiple teams in CODEOWNERS does not require each team to approve; use required checks when both approvals are needed.

## Transfer and stable identity

Keep existing Nx project names (`widgets-<name>`), widget type IDs, federation container names, build artifact paths (`dist/apps/widgets/<name>/browser`), built-in app and workspace IDs and placement IDs stable through ownership and path moves.
Allocate globally unique IDs for new widgets and treat the original namespace as permanent.
Widget remotes live under `apps/widgets/<domain>/<widget-group>/<widget>` with the domain folder matching their `domain:<id>` tag and the group registered in `configuration/domains/<domain>.json`; the generator requires `--project` and `--group`, derives the domain from the registry and does not edit host files.
The shared widget inventory requires that grouped layout, rejects unregistered groups, duplicate Nx project names, widget types, containers or ports and stale local development manifests.
Widget lifecycle and replacement decisions stay in `configuration/widgets/<widget-type>.json` and never move source paths; see [widget-lifecycle.md](./widget-lifecycle.md).
A maintainer transfer updates registry maintainers, reviewers and release approvers and regenerates CODEOWNERS without changing project IDs, widget IDs, paths, catalogue URLs or asset namespaces.

## Access boundaries

Access decisions come from backend capabilities, release teams and access rules, not from domain ownership or widget presence.
Release actions are authorized through project maintainer, reviewer and environment approver teams; see [ADR 0008](../../docs/adr/0008-project-ownership-workflows-compositions-and-lifecycle.md) and [ADR 0015](../../docs/adr/0015-remove-shared-compositions.md).
The local backend applies pilot access rules keyed by catalog app, workspace and widget IDs in `tools/local-backend/auth/access-rules.mjs`; see [auth-and-access.md](../../apps/showcase/docs/auth-and-access.md) for the current rules and capabilities.
Release permissions come from the project registry and environment pointer rules, not from workspace capabilities or domain ownership; production identity, entitlements and release approvers remain explicit launch decisions.

## Validation

```sh
npx nx run projects:check
npx nx run projects:sync-codeowners
npx nx run projects:test
npx nx run local-backend:test
npm run test:tools
```

See [repository-structure.md](../../docs/repository-structure.md) for directory responsibilities and team boundaries, [platform-architecture.md](../../docs/platform-architecture.md) for how the platform works end to end, [ADR 0008](../../docs/adr/0008-project-ownership-workflows-compositions-and-lifecycle.md) for the registry and review decision, [ADR 0005](../../docs/adr/0005-widget-layout-generator-local-development-and-tests.md) for nested widget paths, stable identity, shared package maintainer records, suite records and E2E selection, and [widget-onboarding.md](./widget-onboarding.md) for the complete widget onboarding checklist.
