# Project Onboarding

Follow the steps in order; each later step validates what the earlier ones wrote.
Use `configuration/projects/order-execution.json` as the widget-bearing template and `configuration/projects/research-task-routing.json` as the workflow-only template.

## 1. Project record

Create `configuration/projects/<project-id>.json` with the same fields as the templates:

- `schemaVersion`: `1`.
- `projectId`: kebab-case, equal to the file name, never derived from a team name.
- `domainId`: one of the IDs in `tools/projects/domains.mjs`.
- `description`: one line naming the capability or workflow the project owns.
- `maintainers` and `reviewers`: team IDs that exist in `tools/local-backend/auth/mock-identity.mjs`.
- `supportedEnvironments` and `releaseApprovers`: every environment in `supportedEnvironments` needs explicit approver teams in `releaseApprovers`; add `production` only with explicit user approval and matching evidence in `configuration/launch-gates.json`.
- `e2eSuites`: structured suite entries with `suiteId`, `specs`, `config`, `tier` and optional `integration: true`, for example `tests/compositions/workflow-expansion.spec.ts`. Register every root spec owned by the project and keep suite descriptors identical when multiple projects share a spec.
- `supportRunbook`: the doc that tells support who to contact.
- `sharedPackages`, only when the project owns a `libs/widget-kit/<family>` package: one record per package with `package`, `path`, `maintainers`, `reviewers`, `supportedConsumers`, `compatibilityWindow`, `consumerValidation` and `consumerSuites`. See `docs/shared-widget-components.md`.

Replace fixture team IDs and fixture approvers with real ownership as part of the task only when the user supplies them; otherwise keep them and say they remain launch decisions.

## 2. Ownership tags

- Give each owned widget remote exactly one `project:<project-id>` and one `domain:<domainId>` tag alongside `scope:widgets` and `type:widget-remote`, and keep its path at `apps/widgets/<domainId>/<widget>`.
- Give each domain-owned service library under `libs/<domain>-service` the same pair; `libs/instrument-service` and `libs/chat-service` stay unowned shared mocks.
- Never add a second owning project tag to another project's widget; reference it from a composition instead.

## 3. App and composition fixtures

Add `configuration/apps/<workflow-id>/app.json` and `configuration/apps/<workflow-id>/composition.json` for every workflow the project owns:

- `app.json` uses `id` `builtin:<workflow-id>`, a kebab-case `slug` equal to the workflow id, workspaces listing `widgetTypes` of registered widgets, and a `category` that is a canonical label from `configuration/app-categories.json`; the registry also maps categories to app card accent palette keys.
- `composition.json` names the owning project in `ownerProjectId` and uses stable placement IDs, the 12-column grid and required versioned message links.
- Fixtures reuse widget remotes owned by other projects.
- Follow `apps/showcase/docs/compositions.md` and `tools/local-backend/docs/recipes.md` for exact record shapes.
- Add fixture teams to `tools/local-backend/auth/mock-identity.mjs` only when authoring in the local backend needs them.

## 4. CODEOWNERS

Run `npx nx run projects:sync-codeowners` after record, app, composition or path changes.
Never hand-edit `.github/CODEOWNERS`; the generator derives project paths and `configuration/apps/<workflow-id>/` entries from the records.

## 5. Launch gates and pilot measurements

- Update `configuration/launch-gates.json` only through the rules in `configuration/docs/launch-gates.md`: required gates, passed evidence and `productionOnboarding.approvedProjects`.
- Update `configuration/measurements/pilot.json` when `projects:check` reports stale cross-domain counts; keep the recorded `commands`, `recordedAt` and evidence references accurate.

## 6. Docs

1. `configuration/docs/domain-ownership.md`: add or update the registered projects table row, shared package rows, and the taxonomy row when the task adds a domain.
2. `configuration/docs/domain-onboarding.md`: update pending onboarding and clear any gap the change closes.
3. `configuration/docs/launch-gates.md`: add the project row to the workflow-only onboarding table when onboarding a workflow owner.
4. Refresh affected indexes through `doc-manager` and READMEs through `readme-manager`; update `configuration/docs/index.md` rows and `docs/index.md` rows only when a document's purpose or `Read when` trigger changes.

## 7. Validate

Run the validation commands in `SKILL.md` section 5.
Run `npx nx run local-widget-host:sync-manifest` alongside them only when new widget remotes were created through `widget-manager`.
