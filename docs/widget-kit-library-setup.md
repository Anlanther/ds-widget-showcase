# Widget Kit Library Setup

This document covers creating a shared widget-kit library under `libs/widget-kit/<domain>` and recording it in the project registry.
For placement, dependency rules, boundary rules, and promotion, see [shared-widget-components.md](./shared-widget-components.md).
For agent-facing rules, see the `widget-kit-manager` and `domain-manager` skills.

## Creating a widget-kit library

Create a package only when a second widget needs the same component or the shared behavior is explicitly required.
Keep the child component in `apps/widgets/<domain>/<widget-group>/<widget-name>/src/app/components/` until then; the main widget component lives at `apps/widgets/<domain>/<widget-group>/<widget-name>/src/app/<widget-name>.{ts,html,scss}`.
Group components by domain or cohesive family, one Nx library per family, not one per component.

Mirror `libs/widget-frame` for the package layout and build setup:

- `libs/widget-kit/<domain>/project.json` with name `widget-kit-<domain>`, tags `["scope:widgets", "type:widget-lib"]`, and an `@nx/angular:package` build target writing to `dist/libs/widget-kit/<domain>`.
- `libs/widget-kit/<domain>/ng-package.json` with `dest: "../../dist/libs/widget-kit/<domain>"`, `entryFile: "src/index.ts"`, and `lib.styleIncludePaths: ["../../design-system/styles/scss"]` when the package uses `@design-system/styles`.
- `libs/widget-kit/<domain>/package.json` with the package name `@widget-kit/<domain>`, Angular and design system peer dependencies, and `sideEffects: false`.
- `tsconfig.json`, `tsconfig.lib.json`, `tsconfig.lib.prod.json`, `src/index.ts`, `README.md`, `docs/index.md`, and a component doc following the package docs layout.
- A `tsconfig.base.json` path alias `@widget-kit/<domain>` to `./libs/widget-kit/<domain>/src/index.ts`.
- An entry in `createSharedConfig()` in `tools/module-federation/shared.ts` for `@widget-kit/<domain>` so the host and remotes share one module identity and one service instance.
- `wk-` selectors and `Wk` class names.

Add the package to the shared-library reference in [shared-libraries.md](./workspace-projects/shared-libraries.md) when it is created.
Record the package in a `sharedPackages` entry in the owning project record in `configuration/projects/<project-id>.json`, run `npx nx run projects:sync-codeowners`, and validate with `npx nx run projects:check`.
Do not add release or publishing configuration unless publishing is explicitly decided; widget-kit packages start as workspace libraries like `libs/widget-frame`.

## Shared package registry records

Each shared widget-kit package is owned by one registered project through its `sharedPackages` records.
`npx nx run projects:check` requires a record for every `libs/widget-kit/<family>` package and generates a CODEOWNERS entry from its maintainers.

| Field | Purpose |
| --- | --- |
| `package` | Published workspace package name, for example `@widget-kit/grid`; must match its `package.json` name. |
| `path` | Workspace path containing `project.json`, for example `libs/widget-kit/grid`. |
| `maintainers` | Accountable team IDs for the package, used for CODEOWNERS ownership. |
| `reviewers` | Additional teams that review changes, including cross-domain consumer representatives where relevant. |
| `supportedConsumers` | Registered project IDs that may consume the package across domains. |
| `compatibilityWindow` | Human-readable compatibility guarantee for deprecated public APIs, for example `Two minor releases`. |
| `consumerValidation` | Commands that must pass for the supported consumers before releasing a breaking or shared behaviour change. |
| `consumerSuites` | End-to-end specs owned by supported consumers that validate the package and are selected when the package changes. |

Maintainers keep package APIs, tests, and docs current; consumers keep their widget adapters and host flows passing and report incompatibilities during the compatibility window.
Changing maintainers or reviewers updates the registry and CODEOWNERS without renaming the package, its import alias, or its consumers.
Shared widget packages are shared as singletons through `createSharedConfig()` with `requiredVersion: "^0.0.0"`; before remotes with different widget-kit versions are deployed independently, decide the shared library versioning and compatibility policy.
