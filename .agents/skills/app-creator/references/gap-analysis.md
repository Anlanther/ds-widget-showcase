# Gap Analysis

Use this reference when porting an HTML prototype or workflow prompt, classifying mismatches, or writing the GAP register.
Use generic examples in plans and never encode a specific external demo as repository guidance.
When generating a showcase review mockup or implementing an approved mockup, read `references/mockup-and-handoff.md`; the GAP taxonomy, confirmation rule and anti-copy rules apply there too.

## Workflow extraction checklist

Extract from the prompt or HTML:

- purpose and target users
- personas, groups, roles, entitlements and action permissions
- workflow steps and decision points
- navigation, workspaces and views
- widgets, panels, controls and actions
- data entities, fixtures, state ownership and persistence
- events with publishers, subscribers, payloads and sensitivity
- guards, denied-action behavior and audit requirements
- layout, responsiveness and visual hierarchy
- acceptance criteria

Treat HTML markup, CSS and inline scripts as a behavioral specification, not code to copy.
Treat generated mockups under `/demo` as approval artifacts and acceptance references, never implementation source.

## Translation decisions

Record how each external concept maps:

- application to app seed and app tab
- navigation section to workspace
- panel or widget to widget remote placement
- global selector, role banner or shell control to host chrome, widget or GAP
- topic to typed message type and payload contract
- persona, group, role or entitlement to policy subjects and capabilities
- inline script state to service, widget state or host state
- CSS layout to 12-column grid and compact mobile stack
- app overview and contracts to the persisted app document

## GAP taxonomy

- **Supported**: available directly in showcase.
- **Adaptation**: same intent with a different implementation.
- **Platform gap**: requires host, shell, identity, backend or interop changes.
- **Contract gap**: requires new message types, payloads, services or metadata contracts.
- **Ownership gap**: requires project, domain, widget group, persona, group or team onboarding.
- **Out of scope or rejected**: re-implementing host infrastructure, copying prototype implementation, treating UI hiding as security.

## GAP register fields

Each entry records:

- ID and requirement
- current platform behavior
- classification
- impact
- options with tradeoffs
- recommended option
- owning skill or decision
- confirmation status

Use `templates/gap-register.md`.

## Generic example GAPs

- A workflow expects events to reach widgets in other workspaces while private channels isolate workspaces by default.
- A workflow expects per-action enablement while the platform has visibility levels and platform capabilities but no action-level RBAC.
- A workflow expects a global selector, role banner, live role switch or persisted cross-role audit log that belongs to shell or backend infrastructure.
- A workflow expects controlled entity data on the event bus while the platform requires identifiers plus service lookups.
- A workflow requires a hand-positioned initial layout while app seeds only order widget types and rely on metadata defaults.
- A workflow expects a role or permission concept requiring identity fixtures, roles or capabilities not in the baseline.
- A workflow protects sensitive data with a hidden workspace while backend authorization is still required.

## Owning skills for GAP follow-up

| GAP area                                     | Owner                                                 |
| -------------------------------------------- | ----------------------------------------------------- |
| Host shell, global chrome, role switch UI    | `showcase-host-manager`, `doc-manager`, `adr-creator` |
| Access levels, policies, users, roles        | `access-manager`                                      |
| Interop, channel topology, audit events      | `interop-manager`                                     |
| Domain services and sensitive data contracts | `mock-services-manager`, `state-management`           |
| Shared components and toolkits               | `widget-kit-manager`                                  |
| Widget remotes and metadata                  | `widget-manager`                                      |
| Projects, domains, groups and ownership      | `domain-manager`                                      |
| Documentation structure                      | `doc-manager`, `readme-manager`                       |
| Architecture decisions                       | `adr-creator`                                         |

Platform and contract gaps that require core-owned changes become core requests through `showcase-rubric`; keep the GAP ID as the request reference.
Approved host work is implemented through `showcase-host-manager`.

## Confirmation rule

Never implement a platform-level GAP automatically.
Present options, consequences and a recommendation, and wait for explicit approval.
If a task needs a role or capability expansion, identity baseline change or new channel mode, record it as a GAP even when a workaround exists.
