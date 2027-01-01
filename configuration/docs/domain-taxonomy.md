# Domain Taxonomy

Showcase domains are provisional, workflow-based business responsibility labels rather than organisation-chart units.
The domain list is defined in `tools/projects/domains/domain-groups.mjs`, and project records reference a domain through `domainId`.
Domains label ownership only: they never grant permissions, restrict widget placement or classify consumers.
Placement and onboarding rules live in [domain-onboarding.md](./domain-onboarding.md), and project records, tags and review rules live in [domain-ownership.md](./domain-ownership.md).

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

Domains with widget remotes register capability groups in `configuration/domains/<domain-id>.json` and place remotes under `apps/widgets/<domain>/<widget-group>/<widget>`; see [domain-ownership.md](./domain-ownership.md#widget-groups).
Register the optional enterprise-support domains (`records-document-management`, `internal-audit-assurance`, `facilities-workplace`, `technology-service-management`) only after internal operations confirms them in scope.
