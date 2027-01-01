# Ownership and Location

Use this reference when choosing projects, domains, widget groups, file locations or ownership records.

## Core rules

- Domain is business responsibility taxonomy, never a permission or placement restriction.
- Domain and project tags classify ownership and never grant data access.
- Prefer existing domains, projects and widget groups over creating new ones.
- A project is placed with the team accountable for its business capability, data and support.
- App owner registration gives app folder review ownership, not widget release rights.
- Ownership, domain, project, tag, CODEOWNERS and launch-gate mechanics belong to `domain-manager`.
- App composition, workspace topology, widget ordering and app seed content belong to `app-creator`.

## Widget remote location

- Widget remotes live at `apps/widgets/<domain>/<widget-group>/<widget>`.
- The domain folder matches the `domain:<id>` tag and a registered project record.
- The widget group must be declared in `configuration/domains/<domain>.json` before generating a widget.
- Widget remotes carry exactly one `project:<id>` tag and one `domain:<id>` tag alongside `scope:widgets` and `type:widget-remote`.
- Generate widgets with `NX_TUI=false NX_DAEMON=false npx nx g @workspace/widget-plugin:widget-library <name> --project <project-id> --group <widget-group>`.
- Run generators one at a time because port allocation reads the shared widget inventory.
- Run `npx nx run local-widget-host:sync-manifest` after adding, moving or removing widgets.
- Do not hand-edit `apps/showcase/public/module-federation.manifest.json` or showcase `implicitDependencies`.

## Service library location

- Domain models, fixtures, transport and shared domain state live in `libs/<domain>-service` under the `@<domain>-service/<domain>-service` path alias.
- Domain-owned service libraries carry the matching `project:<id>` and `domain:<id>` tags.
- Cross-domain shared mocks without ownership tags remain the exception.
- A service used only inside one shared widget component may start internal to its widget-kit library and moves to `libs/<domain>-service` when a second consumer appears or its state must be shared.
- `tools/local-backend` owns catalog, session, access-policy, release and per-user state, not domain business data.
- `libs/testing-utils` owns shared test seeding and is not a runtime service.

## Stable identity

Keep these identifiers stable through path moves, ownership transfers and maintainer changes:

- Nx project name `widgets-<widget-name>`
- widget type ID in metadata `type`
- federation container name `widgets_<snake_case_name>`
- widget dev server port
- build output path `dist/apps/widgets/<widget-name>/browser`
- app IDs, workspace keys and placement IDs
- interop message wire values

Never reuse a retired widget type, Nx project name or container for a new widget.
See `docs/identifiers.md`, `docs/repository-structure.md` and `configuration/docs/domain-ownership.md` for the authoritative rules.

## Ports and devcontainer

- Read `.devcontainer/devcontainer.json` before generating or documenting commands that start a server, host or preview.
- Only browser-facing fixed ports belong in `.devcontainer/devcontainer.json` `forwardPorts`.
- Widget dev server ports stay internal behind the local gateway.
- Run `npx nx run ports:check` after adding, moving or removing widgets, and update `.devcontainer/devcontainer.json` only when a new fixed browser-facing port is added.

## Ownership records and validation

Use `domain-manager` to register or change:

- `configuration/projects/<project-id>.json`
- controlled widget groups in `configuration/domains/<domain>.json`
- app seeds under `configuration/apps/<slug>/app.json`
- generated `.github/CODEOWNERS`
- `configuration/launch-gates.json` and `configuration/measurements/pilot.json`

Run the validations required by `domain-manager`:

```sh
npx nx run projects:sync-codeowners
npx nx run projects:check
npx nx run projects:test
npx nx run ports:check
npm run test:tools
npm run docs:check
```

Run `npx nx run local-backend:test` after changing app fixtures, release fixtures or fixture teams in `tools/local-backend/auth/oauth/mock-identity.mjs`.
Run `npm run test:release` when gate evidence or production approval changes.
Never claim production onboarding approval, release descriptor or widget release without explicit approval.
