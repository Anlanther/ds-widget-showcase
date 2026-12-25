# Project Validation

`tools/projects` validates the ownership and composition records shared by the Nx workspace, local backend and widget generator.
It runs without executing widget remotes.

## Commands

```sh
npx nx run projects:check
npx nx run projects:sync-codeowners
npx nx run projects:test
```

`projects:check` validates all records and exits with a non-zero status on errors.
`projects:sync-codeowners` rewrites `.github/CODEOWNERS` after record or path changes.
`projects:test` runs the registry, inventory and CODEOWNERS tests.

## Validated records

- Project records in `configuration/projects/<project-id>.json`, including domain IDs, maintainers, reviewers, environments, release approvers, integration suites and support runbooks.
- Shared package records with package names, paths, maintainers, reviewers, supported consumers, compatibility windows and consumer validation commands.
- `project:<id>` and `domain:<id>` ownership tags, nested widget domain folders and duplicate Nx project, widget type, container or port entries.
- Widget metadata capabilities, including known interop message wire values.
- Reviewed app seeds under `configuration/apps/<workflow-id>/app.json`.
- Shared composition definitions under `configuration/apps/<workflow-id>/composition.json`, including app and workspace references, placement IDs, layout bounds and required message links.
- Generated `.github/CODEOWNERS` content.
- Widget metadata compatibility fields, while release descriptor, environment pointer, host profile and catalogue compatibility validation lives in `tools/releases` and runs through `npx nx run releases:check`.

## Module layout

- `widget-inventory.mjs` is the public inventory facade over scanning, metadata parsing, config readers and interop wire-value collection.
- `project-registry.mjs` is the public registry facade over record validation, shared package validation, team validation and CODEOWNERS generation.
- `check-projects.mjs` orchestrates ownership, widget metadata, shared package coverage, composition and CODEOWNERS checks.
- `composition.mjs` validates composition definitions through focused workspace, placement and link validators.

## Related docs

See [domain-ownership.md](../../../docs/domain-ownership.md) for the domain taxonomy, registry schema and review rules.
See [widget-onboarding.md](../../../docs/widget-onboarding.md) for the onboarding sequence that runs these checks.
See [releases.md](../../releases/docs/releases.md) for release descriptor, pointer and catalogue compatibility validation.
