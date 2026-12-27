# Ownership Transfer

A transfer changes who owns deliverables without changing their identities.
Decide first whether the capability moves: a team change alone stays a maintainer transfer inside the same project and domain, while a different accountable business capability changes the project, the domain or both.

## 1. Keep identities stable

Do not change `projectId`, Nx project names (`widgets-<name>`), widget type IDs, federation container names, ports, build output paths (`dist/apps/widgets/<name>/browser`), placement IDs, app and workspace IDs, catalogue URLs or asset namespaces.
Keep the original namespace permanent and allocate new globally unique IDs for new artefacts.

## 2. Update records

- Change `maintainers`, `reviewers` and the `releaseApprovers` teams for every supported environment in `configuration/projects/<project-id>.json`.
- Move `sharedPackages` records only when the shared package itself changes owner, and update their `maintainers` and `reviewers` with the library tags.
- When a widget changes project, update its `project:<id>` tag; when it changes domain, update `domain:<id>` and move the remote to `apps/widgets/<new-domain>/<widget>` through `widget-manager`.
- When a service library changes project or domain, update its tag pair through `mock-services-manager`.
- Replace fixture teams with real ownership only when the user supplies them.

## 3. Regenerate and document

1. Run `npx nx run projects:sync-codeowners`.
2. Update the registered projects table row in `configuration/docs/domain-ownership.md`; update `configuration/docs/domain-onboarding.md` pending onboarding only when the transfer changes it.
3. Refresh affected indexes through `doc-manager` and READMEs through `readme-manager`.

## 4. Validate

Run the validation commands in `SKILL.md` section 5.
When a widget remote path, release descriptor or gate evidence changed, also run `npx nx run local-widget-host:sync-manifest` and `npm run test:release`.
