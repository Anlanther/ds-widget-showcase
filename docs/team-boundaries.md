# Team Boundaries

This document defines ownership, review boundaries, CODEOWNERS expectations, and where to start common changes.
Repository layout and directory responsibilities live in [repository-structure.md](./repository-structure.md), and domain and project ownership records live in [domain-ownership.md](../configuration/docs/domain-ownership.md).

## Ownership and review boundaries

| Role                       | Owns                                                                                                                                                         | Review boundary                                                                                                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Core                       | Host, shared contracts, dependency rules, generators, validation tooling, repository documentation, launch gates and measurements, and core example widgets. | Changes to the host, shared contracts, dependency rules, generators, launch gates, measurements or deployment policy require core review and affected owner review where relevant. |
| Widget project maintainers | Widget remotes, owned domain service libraries, project release evidence and project records.                                                                | Domain-only changes require the owning project's review and automated host compliance checks instead of blanket core approval.                                                     |

| Shared package maintainers | `libs/widget-kit/<family>` APIs, tests, docs, compatibility windows and supported consumers. | Package maintainers record reviewers, supported consumers and consumer validation commands in the project registry. |

`.github/CODEOWNERS` is generated from project records, tagged project paths and app owner folders.
Run `npx nx run projects:sync-codeowners` after changing ownership records or app folders and `npx nx run projects:check` to validate the file.
Listing multiple teams in `CODEOWNERS` does not require each team to approve; use required status checks when multiple approvals are needed.
See [domain-ownership.md](../configuration/docs/domain-ownership.md) for the complete review and transfer policy.
Non-core project teams do not edit core-owned paths; they raise a core request through the `showcase-rubric` skill and keep local work inside paths their project or team owns.
Approved host changes are implemented through `showcase-host-manager`.

## Where to make a change

| Task                                                  | Start with                                                                                                                                                                                                 |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add or move a widget remote                           | [widget-onboarding.md](../configuration/docs/widget-onboarding.md) and the `widget-manager` skill.                                                                                                         |
| Register a project, domain or ownership transfer      | [domain-ownership.md](../configuration/docs/domain-ownership.md) and [domain-onboarding.md](../configuration/docs/domain-onboarding.md).                                                                   |
| Share a component between widgets                     | [shared-widget-components.md](./shared-widget-components.md) and the `widget-kit-manager` skill.                                                                                                           |
| Add or change a service                               | [services.md](./workspace-projects/services.md) and the `mock-services-manager` skill.                                                                                                                     |
| Add an interop message or channel behavior            | [message-catalog.md](../libs/interop/docs/message-catalog.md) and the `interop-manager` skill.                                                                                                             |
| Seed an app or workspace                              | [widget-onboarding.md](../configuration/docs/widget-onboarding.md), [recipes.md](../tools/local-backend/docs/recipes.md) and [launch-gates.md](../configuration/docs/launch-gates.md).                     |
| Add or change an app category or accent mapping       | [app-categories.md](../configuration/docs/app-categories.md) and the `domain-manager` skill.                                                                                                               |
| Create or promote a widget release                    | [widget-release-model.md](../configuration/docs/widget-release-model.md), [releases.md](../tools/releases/docs/releases.md) and the `release-manager` skill.                                               |
| Change deployment or production onboarding            | [deployment.md](./deployment.md), [workflows.md](./workflows.md), [launch-gates.md](../configuration/docs/launch-gates.md) and the `release-manager` skill.                                                |
| Change showcase host behavior                         | [platform-architecture.md](./platform-architecture.md), [applications-and-widgets.md](./workspace-projects/applications-and-widgets.md), [testing.md](./testing.md) and the `showcase-host-manager` skill. |
| Change widget behavior                                | [platform-architecture.md](./platform-architecture.md), [applications-and-widgets.md](./workspace-projects/applications-and-widgets.md), [testing.md](./testing.md) and the `widget-manager` skill.        |
| Request a core-owned capability or report conformance | The `showcase-rubric` skill and [team-boundaries.md](./team-boundaries.md).                                                                                                                                |
| Add or change documentation                           | [docs/index.md](./index.md) and the `doc-manager` skill.                                                                                                                                                   |
