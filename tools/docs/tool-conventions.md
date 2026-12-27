# Tooling Conventions

This document defines the layering, module, argument handling and shared boundary conventions for Node tooling packages under `tools/`.
Use it together with the package docs indexes and [ADR 0010](../../docs/adr/0010-tooling-layering-and-shared-boundaries.md).

## Layering

Tool packages keep three layers with dependencies pointing inward.

```mermaid
flowchart TD
    Entrypoint["Entrypoint: CLI or route table"] --> UseCase["Use cases and loaders"]
    UseCase --> Rules["Rules and pure domain modules"]
    Rules --> Shared["tools/shared policy-free primitives"]
```

- Entrypoints parse arguments, call a use case, format text or JSON, set the exit code and map results for HTTP routes.
- Use cases and loaders own I/O at the edges, orchestrate validation and persistence, and receive side-effecting inputs such as `workspaceRoot`, `nowIso` and git runners.
- Rules and pure domain modules take plain data and return `string[]` errors or result data without importing `node:fs`, `node:child_process` or reading `process`, environment variables or git state.
- Shared primitives live in `tools/shared/` and contain only policy-free helpers.

## Package folder layout

- Keep CLI and Nx entrypoints, executable scripts and stable public facades at the package root with their names and paths unchanged.
- Group internal runtime modules and their `*.test.mjs` tests into focused category subfolders such as `plan/`, `widget-deployment/`, `selection/`, `environments/`, `repository/`, `checks/`, `rules/`, `support/`, `auth/`, `catalog/`, `composition/`, `http/`, `normalizers/`, `release/`, `state/`, `widget-lifecycle/`, `gateway/`, `discovery/`, `launch/`, `ownership/`, `pilot/`, `records/`, `widgets/`, `validation/`, `publishing/`, `cli/`, `results/`, `text/` and `git/`.
- Keep package configuration, docs and generated assets in their existing folders; do not add new category levels beyond what the package needs.
- Update relative imports, path-reference tests, package test globs (`tools/<package>/**/*.test.mjs`) and documentation links whenever modules move between folders.

## Module boundaries

- Split modules by reason to change: argument parsing, validation rules, state transitions, transport and CLI output each belong in their own focused module.
- Keep rule modules typically between 60 and 150 lines, non-entry runtime modules at or below 200 lines with a hard ceiling near 250 lines, and entrypoints at or below 80 lines.
- `tools/check-tool-module-size.mjs` enforces the 250-line hard ceiling for runtime `.mjs` modules under `tools/`, excluding `*.test.mjs` files; add a justified entry to `OVERSIZED_MODULE_ALLOWLIST` only for an exception agreed in review.
- Avoid one-function files unless the module has a distinct contract that makes the boundary meaningful.
- Keep existing public entrypoints as thin permanent facades with unchanged exports and paths referenced by `package.json`, `project.json`, workflows, docs, skills, tests and generator `requireFromHere` calls.
- Re-export extracted public functions from the original facade when existing callers import them.
- Never rename a CLI entrypoint path without updating every manifest, workflow, doc, skill, test and generator reference in the same change.
- Guard executable scripts with an `isMain` check and do not read, parse or validate files at module load time.
- Keep route modules as declarative route tables with shared route helpers and named handler functions.
- Split a route module when it approaches 160 to 180 lines or a single handler approaches 60 to 80 lines; do not create one file per endpoint.

## Result and dependency contracts

- Pure validators and checks take `(value, deps) => string[]` and return messages instead of throwing.
- Loaders take `(workspaceRoot, deps) => { data, errors }` and own filesystem or configuration reads.
- Authoring use cases take one input object and return `{ ok: true, ... }` or `{ ok: false, status, error, errors? }`.
- HTTP adapters map use case results to `HttpError` or JSON responses, and CLI entrypoints map results to text or exit codes.
- Pass narrow dependency objects with only the read model a function needs instead of a shared context object.
- Inject `workspaceRoot`, `nowIso`, git runners and other side-effecting inputs so pure rules stay deterministic and testable.
- Replace ordered if/else chains with ordered rule tables or registries so adding a category or rule changes one module.

## Shared layer admission

A helper belongs in `tools/shared/` only when all three conditions hold:

- at least two current consumers import it,
- it contains no domain policy,
- it has no I/O side effects.

Keep domain helpers local to their package, including release file existence checks, catalogue app lookups, route helpers and authorization or team policy.
The shared layer contains only these policy-free modules:

- `validation/validation.mjs` with record, string, non-negative integer and positive integer guards.
- `cli/cli-args.mjs` with `parseCliArgs`, a declarative string, boolean and list option parser supporting flags, aliases, defaults, environment fallbacks, inline values, missing-value modes and repeated-token merging or raw value appending.
- `results/results.mjs` with `failure(status, error, errors?)` for state use cases.
- `selection/selection-tokens.mjs` with comma token splitting and unconstrained selector checks that treat `all` and `*` as unconstrained.

Keep package-specific helpers such as project registry membership checks inside their owning package.

- `text/text.mjs` with `compareText`, `uniqueSorted`, `toPosixPath` and `escapeMarkdownCell`.

Do not create a utility dumping ground or add shared modules for a single consumer.
Disable inline `--flag=value` parsing with `allowInlineValues: false` when an entrypoint only accepts space-separated flag values, so rejected arguments keep their existing error messages.

## Stable public paths

The following paths are public entrypoints or module facades and stay stable through refactors.

- CLI and Nx entrypoints: `tools/docs-check/check-docs.mjs`, `tools/test-plan/plan-e2e.mjs`, `tools/projects/check-projects.mjs`, `tools/releases/check-releases.mjs`, `tools/releases/publish-release.mjs`, `tools/deploy/resolve-widget-deployment.mjs`, `tools/deploy/deploy-widgets.mjs`, `tools/deploy/resolve-environment.mjs`, `tools/deploy/build-showcase.mjs`, `tools/deploy/build-storybook.mjs`, `tools/deploy/publish-github-pages.mjs`, `tools/deploy/publish-production.mjs`, `tools/local-backend/server.mjs`, `tools/local-widget-host/server.mjs`, `tools/local-widget-host/serve-widgets.mjs`, `tools/local-widget-host/sync-manifest.mjs`, `tools/ports/check-ports.mjs`, `tools/ports/graph.mjs` and `tools/local-dev/stop-local.mjs`.
- Imported facades: `tools/docs-check/check-docs.mjs`, `tools/test-plan/plan-e2e.mjs`, `tools/deploy/widget-selection.mjs`, `tools/deploy/resolve-widget-deployment.mjs`, `tools/deploy/deploy-widgets.mjs`, `tools/releases/release-validation.mjs`, `tools/releases/release-state.mjs`, `tools/local-backend/composition-state.mjs`, `tools/local-backend/widget-lifecycle.mjs`, `tools/projects/pilot-measurements.mjs`, `tools/projects/project-registry.mjs`, `tools/projects/widget-inventory.mjs` and `tools/projects/domain-groups.mjs`.
- Generator module reads: `tools/projects/project-registry.mjs`, `tools/projects/widget-inventory.mjs`, `tools/projects/domain-groups.mjs` and `tools/ports/ports.json` are loaded through `requireFromHere` in `tools/widget-plugin/src/generators/widget-library/generator.ts`.

## Testing and validation

- Add characterization tests that pin messages, error ordering, result shapes, exit codes and CLI argument edge cases before splitting a module.
- Keep tests beside the modules they own and split test files alongside module splits while keeping package-local fixture helpers.
- Keep package test globs in `package.json` and each `project.json` covering new `*.test.mjs` files.
- Run the package test target and `npm run test:tools` when a tool package changes, then run the relevant workspace checks such as `projects:check`, `releases:check`, `ports:check` and `docs:check`.
- `npm run test:tools` runs the module-size guard test; run `npm run tool-conventions:check` to report oversized runtime tool modules directly.
- Update the package `docs/index.md` and its module layout description when modules are added, split or removed, and run `npm run docs:check` after documentation or index changes.
