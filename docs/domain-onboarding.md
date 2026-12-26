# Domain Onboarding Batches and Status

Business domains are onboarded onto Showcase in priority batches.
The platform architecture and tooling are shared, while each batch registers the next set of business domains, projects, workflow compositions and service ownership.
Domain and project records live in `configuration/projects/<project-id>.json` and are listed in [domain-ownership.md](./domain-ownership.md).
Domain is a business responsibility label, not a permission or placement boundary.

## Batch sequence and current status

| Batch | Priority domains in onboarding order | Current status | Notes |
| ----- | ------------------------------------ | -------------- | ----- |
| Batch 0 - Foundation | `core` | Registered as `showcase-examples`. | Host shell, design system, mock OAuth session, app catalog, interop, notifications and local widget gateway exist. API gateway or BFF, entitlements, telemetry, feature flags and live identity remain launch-time decisions. |
| Batch 1 - Investment lifecycle spine | `portfolio-management`, `investment-research`, `trading-execution`, `asset-servicing` | `portfolio-exposure` registered under `portfolio-management`; `issuer-research` registered under `investment-research`; `order-execution` registered under `trading-execution` with the `order-blotter` example widget and `Trading Execution` app. `asset-servicing` has no registered project yet. | `portfolio-management` is the central workflow object, `investment-research` feeds it, and `trading-execution` fills the pre-trade gap. `asset-servicing` supplies post-trade and operational reference data when onboarded. |
| Batch 2 - Servicing and mandatory controls | `investor-servicing`, `compliance`, `financial-crime`, `stewardship`; seed `workflow-automation` | `workflow-automation` is seeded as workflow-only project `research-task-routing` with a `research-task-routing` composition. `investor-servicing`, `compliance`, `financial-crime` and `stewardship` have no registered projects yet. | These domains gate onboarding, servicing, marketing and stewardship workflows. Seed only cross-domain approval and SLA orchestration here; mature orchestration lands in Batch 4. |
| Batch 3 - Client, product and advice | `client-onboarding`, `product-fund-lifecycle`, `client-relationship-management`, `client-reporting`, `advisory-guidance`, `distribution-marketing` | `client-reporting` is registered as a workflow-only project with a seeded `client-reporting` composition. The other Batch 3 domains have no registered projects yet. | Client-facing workflows depend on Batch 2 controls and Batch 1 portfolio and asset data. |
| Batch 4 - Enterprise control and finance | `risk-management`, `regulatory-reporting`, `finance-accounting`, `treasury-capital`, `people-rewards`, `data-governance`, mature `workflow-automation` | Registered workflow-only projects are `operational-risk`, `regulatory-filings`, `finance-ledger`, `treasury-ops`, `people-rewards` and `data-catalog`. `employee-directory` under `people-rewards` owns `user-directory-service`. `workflow-automation` matures through the `case-management` app and composition owned by `research-task-routing`. | These workflows reuse existing widget remotes across domains and have no widget releases of their own. |
| Batch 5 - Analytics and optional support | `analytics-reporting`; optional `records-document-management`, `internal-audit-assurance`, `facilities-workplace`, `technology-service-management` | `analytics-workbench` is registered as a workflow-only project with a seeded `analytics-workbench` composition. The optional enterprise-support domains are not registered. | Cross-domain analytics depends on data from earlier batches. Add optional domains only when internal operations are confirmed in scope. |

## Reordering triggers

- Regulatory deadlines may move `compliance` and `regulatory-reporting` earlier than the default batch order.
- A large employer or pension operating line may move `investor-servicing` earlier, immediately after `asset-servicing`.
- `data-governance` may be split so minimal reference-data governance supports Batches 1 and 2 while enterprise catalog and lineage lands in Batch 4.
- `workflow-automation` intentionally straddles batches: seed cross-domain orchestration in Batch 2 and mature full orchestration, SLA queues and multi-domain case management in Batch 4.

## Placement rules

Place a new project with whoever is accountable for its business capability, data and support today.
Keep the domain taxonomy provisional and oriented around financial capabilities rather than the current organisation chart.
Do not create a new domain just because a delivery team changes or a widget gains consumers in several domains.
Add the optional enterprise-support domains only if internal operations end to end includes corporate support functions.
Register project, app and composition records through the same checks in [domain-ownership.md](./domain-ownership.md), [widget-onboarding.md](./widget-onboarding.md) and [launch-gates.md](./launch-gates.md).

## Onboarding a project or domain

1. Choose the owning project and domain from the batch table and [domain-ownership.md](./domain-ownership.md).
2. Add or update `configuration/projects/<project-id>.json` with `domainId`, maintainers, reviewers, supported environments, release approvers, integration suites, support runbook and any `sharedPackages` records.
3. Tag owned widget remotes and domain service libraries with the matching `project:<id>` and `domain:<id>` pair.
4. Use [widget-onboarding.md](./widget-onboarding.md) for new widget remotes, including the generator `--project` requirement and stable identity rules.
5. Add reviewed app and composition fixtures under `configuration/apps/<workflow-id>/` for workflow onboarding, add fixture teams to `tools/local-backend/mock-identity.mjs` when authoring needs them, regenerate `.github/CODEOWNERS` and validate with `npx nx run projects:check`.
6. Record launch gates, evidence and production approval in `configuration/launch-gates.json` through [launch-gates.md](./launch-gates.md); never declare production support without explicit approval.
7. Update `configuration/measurements/pilot.json` when deterministic cross-domain counts change.
8. Update ownership, workspace, service, widget, testing and docs indexes through `doc-manager` and `readme-manager`.

## Current onboarding gaps

- `asset-servicing` from Batch 1 has no registered project or widget yet.
- Batch 2 and Batch 3 service domains remain unregistered beyond the seeded workflow-only owners.
- Batch 5 optional enterprise-support domains remain out of scope until internal operations are confirmed in scope.
- `employee-directory` owns `user-directory-service` but has no widget consumer yet.
- `trading-execution` has the `order-blotter` example widget but no production widgets beyond it.
- Registered workflow-only projects have fixture maintainers and approvers and no widget releases of their own; real ownership staffing and production approvers remain launch decisions.

## Related documents

- [Repository structure and team boundaries](./repository-structure.md)
- [Platform architecture](./platform-architecture.md)
- [Domain, project and ownership model](./domain-ownership.md)
- [Widget onboarding checklist](./widget-onboarding.md)
- [Launch gates and pilot measurements](./launch-gates.md)
- [Widget release model](./widget-release-model.md)
