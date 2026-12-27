# Domain and Project Onboarding

Domain and project records live in `configuration/projects/<project-id>.json` and are listed in [domain-ownership.md](./domain-ownership.md).
Domain is a business responsibility label, not a permission or placement boundary.
Load the `domain-manager` skill for the record, tag, fixture, CODEOWNERS, launch-gate and validation steps behind any change here; this document owns placement rules, onboarding steps and pending domain onboarding.

## Placement rules

Place a new project with the team accountable for its business capability, data and support.
Keep the domain taxonomy provisional and oriented around financial capabilities rather than the organisation chart.
Do not create a new domain just because a delivery team changes or a widget gains consumers in several domains.
Add the optional enterprise-support domains only if internal operations end to end includes corporate support functions.
Register project, app and composition records through the same checks in [domain-ownership.md](./domain-ownership.md), [widget-onboarding.md](./widget-onboarding.md) and [launch-gates.md](./launch-gates.md).

## Onboarding a project or domain

1. Choose the owning project and domain from [domain-ownership.md](./domain-ownership.md).
2. Add or update `configuration/projects/<project-id>.json` with `domainId`, maintainers, reviewers, supported environments, release approvers, integration suites, support runbook and any `sharedPackages` records.
   Add or update the controlled capability groups for the domain in `configuration/domains/<domain-id>.json` before generating a widget.
3. Tag owned widget remotes and domain service libraries with the matching `project:<id>` and `domain:<id>` pair.
4. Use [widget-onboarding.md](./widget-onboarding.md) for new widget remotes, including the generator `--project` and `--group` requirements, lifecycle records and stable identity rules.
5. Add reviewed app and composition fixtures under `configuration/apps/<workflow-id>/` for workflow onboarding, add fixture teams to `tools/local-backend/auth/mock-identity.mjs` when authoring needs them, regenerate `.github/CODEOWNERS` and validate with `npx nx run projects:check`.
6. Record launch gates, evidence and production approval in `configuration/launch-gates.json` through [launch-gates.md](./launch-gates.md); never declare production support without explicit approval.
7. Update `configuration/measurements/pilot.json` when deterministic cross-domain counts change.
8. Update ownership, workspace, service, widget, testing and docs indexes through `doc-manager` and `readme-manager`.

## Pending onboarding

- Register a project and widget group for `asset-servicing` before onboarding its first widget.
- Register projects for `investor-servicing`, `compliance`, `financial-crime`, `stewardship`, `client-onboarding`, `product-fund-lifecycle`, `client-relationship-management`, `advisory-guidance` and `distribution-marketing` before onboarding their first widget or workflow.
- Register optional enterprise-support domains (`records-document-management`, `internal-audit-assurance`, `facilities-workplace` and `technology-service-management`) only after internal operations confirms them in scope.
- Add a widget consumer for `user-directory-service` under a people-rewards or workflow reviewer project.
- Add production widgets to `trading-execution` as the domain expands beyond `order-blotter`.
- Staff workflow-only projects with real maintainers, reviewers and production approvers before production onboarding; fixture teams cover local authoring and validation.

## Related documents

- [Repository structure and team boundaries](../../docs/repository-structure.md)
- [Platform architecture](../../docs/platform-architecture.md)
- [Domain, project and ownership model](./domain-ownership.md)
- [Widget onboarding checklist](./widget-onboarding.md)
- [Launch gates and pilot measurements](./launch-gates.md)
- [Widget release model](./widget-release-model.md)
