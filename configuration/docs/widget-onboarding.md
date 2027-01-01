# Widget Onboarding Checklist

Use this checklist when adding a widget remote or promoting an existing widget into a new owning project.
For repository structure and platform background, see [repository-structure.md](../../docs/repository-structure.md), [platform-architecture.md](../../docs/platform-architecture.md) and [domain-ownership.md](./domain-ownership.md).

## 1. Prepare ownership

- Choose an existing project record in `configuration/projects/<project-id>.json` or add one using [domain-ownership.md](./domain-ownership.md).
- Confirm the project `domainId` matches the domain folder and that `configuration/domains/<domain>.json` declares the intended capability group under `apps/widgets/<domain>/<widget-group>/<widget>`.
- Confirm maintainers, reviewers, release approvers and structured `e2eSuites` entries are accurate before generation and register every new root spec in the owning record.
- Confirm the widget name is kebab-case and does not reuse an existing Nx project, widget type, container or port.

## 2. Generate the remote

Run the generator with non-interactive Nx settings:

```sh
NX_TUI=false NX_DAEMON=false npx nx g @workspace/widget-plugin:widget-library <name> --project <project-id> --group <widget-group>
```

- Run widget generators one at a time because port allocation reads the shared widget inventory.
- Wait for each generator command to exit before starting the next; the Nx ts-node fallback can remain active briefly after files are written.
- Do not edit `apps/showcase/public/module-federation.manifest.json` or `apps/showcase/project.json` by hand.
- Keep the generated Nx project name `widgets-<name>`, federation container, widget type, port and build output path stable.
- Regenerate the local development manifest after generation:

```sh
npx nx run local-widget-host:sync-manifest
```

## 3. Implement the widget contract

- Keep the generated `src/app/constants/<name>.metadata.ts` as the `./Metadata` source, keep its `hostContractRange` at `^2.0.0`, `requiredSingletons`, `stateSchemaVersion`, and `frame` defaults, and declare `publishes` and `subscribes` when the widget uses interop.
- Render widget content only inside `app-widget-content`; the host owns `app-widget-frame` across workspace, dialog, and preview variants and handles frame actions.
- Review the generated `configuration/widgets/<widget-type>.json` lifecycle record before release; active records require a review date and replacement, merge or removal intent belongs there rather than in compiled metadata.
- Add or update versioned message contracts through `@interop/interop` and the `interop-manager` skill.
- Remove or replace the generated persisted-state scaffold when the widget intentionally keeps only transient placement state.
- Put API access in a domain service under `libs/<domain>-service` and register shared runtime packages in `createSharedConfig()` when a component or library is shared.
- Keep widget-local child components under `src/app/components/<child>/` and never import another widget remote.
- Use `@widget-kit/<family>` for components shared by multiple widgets and record the package in `sharedPackages` through `widget-kit-manager`.

## 4. Wire local fixtures

- Use `app-creator` to plan app seed composition, workspace topology, widget ordering and layout; follow this checklist for the widget remote itself.
- Add reviewed app or workspace seeds under `configuration/apps/<slug>/app.json` when the widget should appear in seeded workspaces.
- Add mock access rules only when the default visible access is insufficient.
- Use [local backend recipes](../../tools/local-backend/docs/recipes.md) for exact seed, access-rule and revision-check formats.
- Use the exact workspace key format `app:<appId>:<workspaceKey>` and nest widget access rules under that workspace ID keyed by widget type.
- Reset local state after fixture changes with `POST /api/dev/reset` or by deleting the state file and restarting the local backend.

## 5. Update ownership and generated files

```sh
npx nx run local-widget-host:sync-manifest
npx nx run projects:sync-codeowners
npx nx run projects:check
npx nx run ports:check
npx nx run interop:check-docs
npm run docs:check
npm run test:tools
```

- Keep `.github/CODEOWNERS` generated from project records and tagged project paths.
- Keep the development manifest generated from the validated widget inventory.
- Update `.devcontainer/devcontainer.json` only when a new fixed browser-facing port is added; widget dev ports stay internal behind the gateway.

## 6. Update documentation

- Update the widget `README.md` with `readme-manager` and its `docs/index.md` and widget docs with `doc-manager`.
- Add the widget docs index to `apps/widgets/<domain>/docs/index.md` with the grouped relative path, and add a new domain group index to `apps/widgets/docs/index.md` when the domain is new.
- Update root `docs/index.md` only when a new top-level docs group is introduced; group folders have no README.
- Update `docs/workspace-projects/applications-and-widgets.md` and any relevant workspace command or generator docs.
- Record a new ADR with `adr-creator` only when the widget introduces an architecture decision not already covered by an existing ADR.
- Keep `configuration/docs/widget-onboarding.md` current when onboarding steps change.

## 7. Validate behavior

- Run targeted lint and build checks for `widgets-<name>` and `showcase`, plus any shared package consumers.
- Run `npx nx run widgets-<name>:e2e` when the widget has a widget-local Playwright suite.
- Run `npm run stop:local` before `npm run test:visual` when backend code, seeds, release fixtures or widget inventory changed.
- Verify the widget in showcase at `http://localhost:4200` and in standalone preview at `http://localhost:4300/widgets/<container>/`.
- Check `sm`, `md` and `lg` density, every token library, light and dark schemes, keyboard focus, accessible names and compact mobile layout.
- Treat console errors and warnings as failures.

## 8. Finish

- Record files added or changed, validation performed and any checks not run.
- Run `showcase-rubric` on the finished widget change, include its dimension scores, blockers and core or owner requests, and raise core requests for any missing core-owned capability instead of editing core paths.
- Keep stable widget identity through future path, ownership or maintainer changes.
- Keep release publication, descriptor creation and catalogue promotion separate from widget onboarding; use [widget-release-model.md](./widget-release-model.md) and [releases.md](../../tools/releases/docs/releases.md) when the widget is ready to release, and keep production approvers, hosting and storage as launch decisions.
