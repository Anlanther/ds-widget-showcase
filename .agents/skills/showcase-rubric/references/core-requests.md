# Core and Owner Requests

Use this reference when a change needs a capability in core-owned or another team's code, or when a boundary violation must become a request.
A request must be reasonable, scalable and unique before it is ready to raise.

## When to produce a request

- Missing host, shared contract, tooling or platform capability that the team cannot implement in its own project.
- Non-core edit to a core-owned path; revert or stop that edit and raise a core request instead.
- A needed change in another project's shared package; raise an owner request to that package maintainer.
- Repeated local duplication that belongs in a shared library, service or platform capability.
- A domain-only need does not produce a core request; keep it local or use the owning team skill.

## Quality bar

### Reasonable

- The capability belongs on a core-owned surface such as the host, shared contracts, design system, platform tooling or common checks.
- The request extends an existing pattern with the smallest useful API and no speculative options.
- It follows accepted ADRs, ownership boundaries and access rules.
- It does not bypass backend authorization or weaken hidden, locked or read-only semantics.
- It has clear acceptance criteria, tests and documentation impact.

### Scalable

- At least two projects or domains would consume it, or it enforces a platform-wide invariant such as security, access, consistency, accessibility, stable identity or compatibility.
- It does not carry team-specific naming, business logic, workflow or one-off layout preference.
- If only one team needs it, prefer local code, an owned domain service or a project-owned widget-kit package instead.
- If it is a shared widget component owned by another project, use an owner request rather than core.

### Unique

- Search existing showcase capabilities and cite the paths checked.
- If an existing feature partially covers the need, propose extending or fixing it instead of adding a parallel feature.
- Do not ask for a new host command, interop message, metadata field or shared package that duplicates an existing surface under another name.
- Check accepted and proposed ADRs so the request does not reopen a deliberately rejected decision.

## Routing

| Need                                                                                                              | Route                                                                                             |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Host shell, global chrome, routing, runtime, catalogue loading, host command handler, dialog host or host-wide UI | Core request with `showcase-host-manager` as implementation owner and the relevant contract skill |
| `@interop/interop` message, channel or host command contract                                                      | Core request with `interop-manager`                                                               |
| Access model, auth, session, policies, roles or capabilities                                                      | Core request with `access-manager`                                                                |
| Shared state contract, persistence or host-widget contract                                                        | Core request with `state-management`                                                              |
| Generic UI primitive, token or design system pattern                                                              | Core request with `ds-manager`                                                                    |
| Shared widget component with cross-domain consumers                                                               | Owner request or widget-kit proposal through `widget-kit-manager`, not core by default            |
| Shared package owned by another project                                                                           | Owner request to that project's recorded maintainers                                              |
| Domain data, domain workflow or team-specific UI                                                                  | Keep local; no request                                                                            |

## Existing capability inventory

Search and cite the matching sources before marking a request unique:

- `apps/showcase/docs/host-commands.md` and `HostCommandType` values: `app.open`, `navigation.setLocked`, `notification.show`, `widget.openDialog`.
- `libs/interop/docs/message-catalog.md`, `channels-and-messaging.md` and `host-commands.md`.
- `libs/shared-state/docs/` for widget metadata, host-widget contract, widget state persistence and shared state contracts.
- `docs/loading-states.md` for loading, unavailable, error and retry states.
- `docs/design-system.md` for the package map and component responsibilities.
- `docs/shared-widget-components.md` and `sharedPackages` records in `configuration/projects/*.json` for existing shared component packages.
- `apps/showcase/docs/index.md` for auth and access, apps, app management, my apps, module federation, state, top bar controls, widget dialogs, lifecycle, workspace widgets and compact mobile behavior.
- `configuration/docs/widget-lifecycle.md`, `widget-release-model.md` and `launch-gates.md` for lifecycle, release and launch capabilities.
- `docs/adr/` through the ADR group in `docs/index.md` for accepted and proposed decisions.
- Exported symbols and registries in code when the documentation is incomplete.

Use `rg`, `find_path` and `grep` to inspect the matching exports, enum members and docs.
Record the exact paths and observations in the uniqueness evidence field.

## Request statuses

- `Ready to raise`: passes all three quality tests and has complete evidence.
- `Extend existing`: an existing feature partially covers the need; propose a compatible extension.
- `Owner request`: belongs to another project's package or maintainer, not core.
- `Not for core`: local, domain-specific or already satisfied; explain where it belongs.
- `Blocked on clarification`: evidence is missing or ownership is ambiguous; ask the user.

## Anti-patterns

- Asking core for domain data, business rules, team-specific workflows or one-off layout preferences.
- Proposing a new command or message when an existing command, message, metadata field or shared package can be extended.
- Speculative generic configuration with no concrete consumer.
- Requests that weaken access decisions, hide authorization gaps or bypass backend enforcement.
- Requests without scale evidence, uniqueness evidence or acceptance criteria.
- Treating a conformance finding as a core request when the team can fix it in its own project.

## Output rules

- Use `templates/core-request.md` for every `Ready to raise` or `Extend existing` request.
- Match the request scope to a single need; split unrelated needs into separate requests.
- Include `showcase-host-manager` as implementation owner when the request needs host work and name the contract owner skill separately.
- Keep `Not for core` and `Owner request` items in the report with a short reason instead of the full core request template.
- Do not invent existing features or claim a capability is missing without the checked paths.
