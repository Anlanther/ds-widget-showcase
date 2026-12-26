# Domain, Project and Ownership Model

Showcase is structured around cross-domain research workflows.
A researcher can compose any compatible widgets they are authorised to use, regardless of which domain builds them or which team maintains them.

## Concepts

- **Domain** describes business responsibility and organises ownership and source taxonomy.
  Domain is not a permission rule and does not restrict where a widget can be placed.
- **Project** is the delivery and support record for artefacts.
  Maintainers, reviewers and release approvers can change on transfer without changing widget IDs, workspace references, catalogue URLs or asset namespaces.
- **Widget** is an independently built Module Federation remote with a stable identity.
- **App** groups workspaces for a user-facing workflow and does not own every widget it uses.

The core team owns common contracts, generators, checks and the Showcase host.
Project maintainers own their widget remotes, domain service libraries and release evidence.
Workflow maintainers own shared composition definitions and their integration tests.

## Registered projects

Project records live in `configuration/projects/<project-id>.json` and are validated by `npx nx run projects:check`.
Each record declares `schemaVersion`, a stable `projectId`, its current `domainId`, maintainers, reviewers, supported environments, per-environment release approvers, named integration suites, a support runbook and optional `sharedPackages` records for shared widget-kit packages.
Production approval is never implicit: an environment listed in `supportedEnvironments` must declare explicit approver teams in `releaseApprovers`.
Those approver teams authorize environment pointer promotion and rollback through the release model in [widget-release-model.md](./widget-release-model.md).

| Project ID              | Domain                 | Maintainer team             | Current artefacts                                                                                                              |
| ----------------------- | ---------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `showcase-examples`     | `core`                 | `team-core`                 | Core example widgets, generic toolkits and showcase host samples                                                               |
| `issuer-research`       | `investment-research`  | `team-investment-research`  | `security-search`, `credit-ratings` widgets, `@research-service/research-service` and shared `@widget-kit/instrument`          |
| `portfolio-exposure`    | `portfolio-management` | `team-portfolio-management` | `portfolio-exposure` widget and `@portfolio-service/portfolio-service`                                                         |
| `order-execution`       | `trading-execution`    | `team-trading-execution`    | `order-blotter` widget, the seeded `trading-execution` app and `@order-service/order-service`                                  |
| `research-task-routing` | `workflow-automation`  | `team-workflow-automation`  | Batch 2 seed plus Batch 4 workflow automation owner for `research-task-routing` and `case-management`, with no widget releases |
| `client-reporting`      | `client-reporting`     | `team-client-reporting`     | Batch 3 workflow owner for the seeded `client-reporting` composition and app, with no widget releases                          |
| `operational-risk`      | `risk-management`      | `team-risk-management`      | Batch 4 workflow owner for the seeded `operational-risk` composition and app, with no widget releases                          |
| `regulatory-filings`    | `regulatory-reporting` | `team-regulatory-reporting` | Batch 4 workflow owner for the seeded `regulatory-filings` composition and app, with no widget releases                        |
| `finance-ledger`        | `finance-accounting`   | `team-finance-accounting`   | Batch 4 workflow owner for the seeded `finance-ledger` composition and app, with no widget releases                            |
| `treasury-ops`          | `treasury-capital`     | `team-treasury-capital`     | Batch 4 workflow owner for the seeded `treasury-ops` composition and app, with no widget releases                              |
| `people-rewards`        | `people-rewards`       | `team-people-rewards`       | Batch 4 workflow owner for the seeded `people-rewards` composition and app, with no widget releases                            |
| `employee-directory`    | `people-rewards`       | `team-people-rewards`       | `@user-directory-service/user-directory-service` for employee and team lookups, desk staffing views and reviewer discovery     |
| `data-catalog`          | `data-governance`      | `team-data-governance`      | Batch 4 workflow owner for the seeded `data-catalog` composition and app, with no widget releases                              |
| `analytics-workbench`   | `analytics-reporting`  | `team-analytics-reporting`  | Batch 5 workflow owner for the seeded `analytics-workbench` composition and app, with no widget releases                       |

Team IDs in the registry are fixture identifiers for local validation.
Real deployments require environment approver mappings that resolve to real review teams.
Workflow maintainers are the `maintainers` and `reviewers` teams of the project named by a composition's `ownerProjectId`.
They can write, import and publish compositions owned by that project, while widget release registration and environment pointer promotion stay with each widget project's own maintainer and release teams; workflow owners never gain deployment rights over the widgets their compositions reference.
The workflow-only fixture projects have no widget remotes and seed the Batch 2, 3, 4 and 5 workflow compositions so workflow authoring and cross-domain reuse can be proven without widget release rights.
Batch 5 optional enterprise-support domains remain out of scope until internal operations are confirmed in scope; see [domain-onboarding.md](./domain-onboarding.md) for the batch sequence and current onboarding status and [launch-gates.md](./launch-gates.md) for the onboarding table and launch-gate policy.

## Shared packages

Every shared widget-kit package is recorded in its owning project's `sharedPackages` array, and `npx nx run projects:check` rejects any `libs/widget-kit/<family>` package that has no record.
Each record declares `package`, `path`, `maintainers`, `reviewers`, `supportedConsumers`, `compatibilityWindow` and `consumerValidation`.
`maintainers` and `reviewers` identify the teams accountable for the package, `supportedConsumers` lists registered project IDs that may consume it across domains, `compatibilityWindow` states how long deprecated APIs remain supported, and `consumerValidation` lists the build or test commands that must pass for the supported consumers before a release.
Shared package ownership is independent of who consumes the package: a shared package does not become core-owned simply because another domain imports it.
The registry check generates `/libs/widget-kit/<family>/` CODEOWNERS entries from the recorded maintainers and fails duplicate package names or paths, missing package manifests and unregistered supported consumers.

## Domain taxonomy

The domain taxonomy is provisional and workflow-based rather than organisation-based.
`systematic-investing` is not a separate domain; quantitative strategies and model-driven rebalancing belong to `portfolio-management`.
Workplace pension scheme administration is part of `investor-servicing`.

| Domain                           | Work it owns                                                                                                                                   |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `core`                           | Showcase host, generic filters and widget shells, common interop, shared toolkit, platform administration and development examples             |
| `investment-research`            | Research capture, credit and equity analysis, ratings and research discovery                                                                   |
| `portfolio-management`           | Portfolio construction, mandates, portfolio risk, discretionary and model-driven rebalancing, quantitative strategies and investment-side cash |
| `trading-execution`              | Order management, execution, allocations, trade capture and pre-trade checks                                                                   |
| `asset-servicing`                | Post-trade servicing and operational reference data                                                                                            |
| `investor-servicing`             | Transfer agency, investor accounts and servicing, workplace pension administration, contributions, pension payroll and benefit calculations    |
| `advisory-guidance`              | Advisor workstation, suitability and risk profiling and guided investment journeys                                                             |
| `client-onboarding`              | Institutional and wholesale client and mandate onboarding, legal-entity setup and KYC execution                                                |
| `client-relationship-management` | Institutional, wholesale and advisor relationships, mandate pipeline, RFP and proposal workflow and service reviews                            |
| `client-reporting`               | Institutional client reporting, statements, performance and attribution packs and client regulatory disclosures                                |
| `product-fund-lifecycle`         | Fund and product setup, share classes, fee schedules, product governance, launches, closures and fund documentation                            |
| `distribution-marketing`         | Product marketing content, campaigns, distributor and advisor enablement and content approval workflow                                         |
| `stewardship`                    | Proxy voting, engagement workflows, stewardship reporting, ESG and carbon-intensity tracking and issuer follow-up and escalation               |
| `compliance`                     | Regulatory compliance, monitoring, conflicts, information barriers, personal-account dealing, marketing review and policy attestations         |
| `financial-crime`                | AML and KYC rules, sanctions screening, transaction monitoring and fraud cases                                                                 |
| `risk-management`                | Enterprise and operational risk, risk register, incidents, controls and business continuity                                                    |
| `regulatory-reporting`           | Transaction reporting, cross-border registrations and filings and fund regulatory reports                                                      |
| `finance-accounting`             | GL, AP and AR, expenses, management accounting, revenue and fee accounting and AUM and client-asset reporting                                  |
| `treasury-capital`               | Cash and liquidity, capital, funding, FX and hedging and corporate treasury workflows                                                          |
| `people-rewards`                 | Employee lifecycle, HR, compensation and PM shareholding and compensation records                                                              |
| `data-governance`                | Data catalog, lineage, quality and enterprise reference-data governance                                                                        |
| `analytics-reporting`            | Cross-domain BI, curated dashboards and self-service analytics                                                                                 |
| `workflow-automation`            | Cross-business task and approval orchestration, SLA queues and multi-domain case management; single-domain automation stays with that domain   |
| `records-document-management`    | Document and records lifecycle, retention and e-discovery (optional)                                                                           |
| `internal-audit-assurance`       | Audit planning, findings and remediation tracking (optional)                                                                                   |
| `facilities-workplace`           | Facilities and workplace services (optional)                                                                                                   |
| `technology-service-management`  | IT incidents, requests, change and problem management (optional)                                                                               |

## Ownership tags

Every widget remote carries exactly one canonical `project:<id>` tag and one `domain:<id>` tag alongside `scope:widgets` and `type:widget-remote`.
Domain-owned service libraries such as `libs/research-service`, `libs/portfolio-service`, `libs/order-service` and `libs/user-directory-service` carry the same pair.
`libs/instrument-service` and `libs/chat-service` remain shared mock services without project ownership tags; assigning explicit ownership or splitting pilot-only fixtures into a domain service remains an open item.
The tags classify ownership; they do not classify consumers and do not restrict which projects may use a widget in a composition.
Refer to another project's widgets in compositions, never by adding a second owning project tag to a widget.
The registry check rejects missing, duplicate or mismatched ownership tags, unknown domains, duplicate project, widget type or container IDs, and widget remotes missing from the registry.

## CODEOWNERS and review

`.github/CODEOWNERS` is generated from `configuration/projects/*.json`, tagged project paths and workflow-owned app folders.
Run `npx nx run projects:sync-codeowners` after changing the registry or app compositions and `npx nx run projects:check` to validate the committed file.
The generated file includes a core default, the `/configuration/apps/` fallback, one entry per reviewed `configuration/apps/<workflow-id>/` folder owned by its composition owner project, configuration project ownership and one entry per registered project path.

- Domain-only changes require the owning project's review and automated host compliance checks instead of blanket core approval.
- Workflow maintainers review and promote their own compositions and reviewed app folders without gaining widget release rights.
- Changes to the host, shared contracts, dependency rules, launch gates, pilot measurements or deployment policy require core review and review from affected owners.
- Listing multiple teams in CODEOWNERS does not require each team to approve; use required checks when both approvals are needed.
- A project transfer updates the registry and review, support and deployment rights without changing widget IDs, workspace references, catalogue URLs or asset namespaces.

## Transfer and stable identity

Keep existing Nx project names (`widgets-<name>`), widget type IDs, federation container names, build artifact paths (`dist/apps/widgets/<name>/browser`), built-in app and workspace IDs and placement IDs stable through ownership and path moves.
Allocate globally unique IDs for new widgets and treat the original namespace as permanent.
Widget remotes live under `apps/widgets/<domain>/<widget>` with the domain folder matching their `domain:<id>` tag; the generator requires `--project`, derives the domain from the registry and does not edit host files.
The shared widget inventory accepts flat directories during migration and rejects duplicate Nx project names, widget types, containers or ports and stale local development manifests.
A maintainer transfer updates registry maintainers, reviewers and release approvers and regenerates CODEOWNERS without changing project IDs, widget IDs, paths, catalogue URLs or asset namespaces.

## Access boundaries

Access decisions come from backend capabilities, workflow maintainer teams and access rules, not from domain ownership or widget presence.
Workflow maintainers author and publish compositions through their owner project's maintainer and reviewer teams; see [ADR 0029](./adr/0029-workflow-maintainer-composition-authoring-and-promotion.md).
The local backend applies pilot rules keyed by catalog app, workspace and widget IDs in `tools/local-backend/access-rules.mjs`: the Portfolio Desk app is hidden from viewers, the Research workspace is locked read-only for viewers, and its Credit Ratings and Portfolio Exposure widgets are hidden from viewers; see [auth-and-access.md](../apps/showcase/docs/auth-and-access.md).

- Release permissions come from the project registry and environment pointer rules, not from workspace capabilities or domain ownership; production identity, entitlements and release approvers remain explicit launch decisions.

## Validation

```sh
npx nx run projects:check
npx nx run projects:sync-codeowners
npx nx run projects:test
npx nx run local-backend:test
npm run test:tools
```

See [repository-structure.md](./repository-structure.md) for directory responsibilities and team boundaries, [platform-architecture.md](./platform-architecture.md) for how the platform works end to end, [domain-onboarding.md](./domain-onboarding.md) for batch priority and current onboarding status, [ADR 0022](./adr/0022-project-registry-ownership-tags-and-codeowners.md) for the registry and review decision, [ADR 0025](./adr/0025-domain-nested-widget-layout-and-stable-identity.md) for nested widget paths, stable identity and shared package maintainer records, [launch-gates.md](./launch-gates.md) for workflow onboarding and production launch gates, and [widget-onboarding.md](./widget-onboarding.md) for the complete widget onboarding checklist.
