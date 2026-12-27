# ADR 0010: Tooling Layering and Shared Boundaries

## Status

Accepted

## Scope

- `tooling`
- `validation`
- `deploy`
- `releases`
- `test-plan`
- `projects`
- `docs-check`
- `local-backend`
- `local-widget-host`

## Context

The Node tools under `tools/` grew as large single-file modules that mix CLI parsing, filesystem access, domain rules and state mutation.
Several tool packages duplicate predicates, argument parsers, selection token normalization and release or composition write pipelines.
Large mixed modules are harder to test in isolation, change safely and compose without pulling in unrelated side effects.

## Decision

### Layered tool packages

Tool packages use three layers with dependencies pointing inward.
Entrypoints parse arguments, call use cases, format output and set the exit code.
Use cases and loaders own I/O at the edges and orchestrate or persist data.
Rules and pure domain modules take plain data and return errors or data without reading files, environment variables, git or process state, and without mutating inputs.
Shared primitives in `tools/shared/` contain only policy-free helpers that have at least two current consumers, no domain policy and no I/O side effects.

### Module and contract rules

- Split modules by reason to change such as argument parsing, validation rules, state transitions, transport or CLI rather than by single function.
- Use uniform contracts: pure validators and checks take `(value, deps) => string[]`, loaders take `(workspaceRoot, deps) => { data, errors }`, and authoring use cases return `{ ok: true, ... }` or `{ ok: false, status, error, errors? }`.
- Keep HTTP adapters responsible for mapping results to `HttpError` or JSON responses and CLI entrypoints responsible for text output and exit codes.
- Pass narrow dependency objects with only the read model each function needs, inject `workspaceRoot`, `nowIso`, git runners and similar side-effecting inputs, and replace ordered if/else chains with rule registries.
- Keep non-entry runtime modules within a soft target of 200 lines and a hard ceiling near 250 lines, keep entrypoints at or below 80 lines, and keep rule modules typically between 60 and 150 lines while avoiding one-function files.
- Keep every existing public entrypoint as a thin permanent facade with unchanged exports and paths referenced by `package.json`, `project.json`, workflows, docs, skills, tests and generator `requireFromHere` calls.
- Guard executable scripts with an `isMain` check and avoid module-load side effects such as reading, parsing or validating files on import.
- Keep route modules as declarative route tables with shared route helpers and named handler functions, splitting further only when a route module approaches 160 to 180 lines or a single handler approaches 60 to 80 lines.
- Enforce the runtime module line ceiling with the dependency-free `tools/check-tool-module-size.mjs` guard, run through `npm run test:tools` and directly through `npm run tool-conventions:check`, with an explicit allowlist for justified exceptions.
- Record the detailed working conventions in [tool-conventions.md](../../tools/docs/tool-conventions.md).

## Alternatives considered

- **Keep the large single-file tool modules** - rejected because mixed responsibilities make pure rules untestable, hide side effects and increase regression risk when any rule changes.
- **Build a generic pipeline framework for all tools** - rejected because a custom abstraction adds indirection beyond the concrete parsing, validation and state transitions these tools need.
- **Split every function into its own file** - rejected because one-function files fragment related rules, increase import noise and make cohesive rule sets harder to read.
- **Create a broad utility dumping ground** - rejected because shared modules need clear admission, ownership and policy-free boundaries to avoid coupling unrelated tools.
- **Move shared helpers without updating consumers in the same change** - rejected because permanent shims and partial migrations leave two sources of truth.
- **Expand the first refactor pass to every tool module** - rejected because validating the layering and shared boundary on the largest modules first keeps the change reviewable and lets later work reuse the same conventions.
- **Rely only on manual review for runtime module size** - rejected because documentation alone lets oversized modules accumulate silently; a small dependency-free guard in the existing tooling test path provides a clear report without adding a package or framework.

## Consequences

- Tool packages become smaller groups of cohesive modules with pure rules that can be characterized and unit tested without filesystem fixtures.
- Shared primitives remove duplicated predicates, argument parsers and selection helpers while keeping package policy local to the owning tool.
- CLI flags, error ordering, messages, responses and exit codes remain stable during extraction because existing entrypoints stay as facades.
- Adding a path category, validation rule or release action requires changing one focused module or rule table instead of editing a monolith.
- All Node tooling runtime modules follow these conventions, and the module-size guard prevents silent growth above the documented ceiling.

## References

- [tool-conventions.md](../../tools/docs/tool-conventions.md)
- [tools/docs/index.md](../../tools/docs/index.md)
- [AGENTS.md](../../AGENTS.md)
- [ADR 0009](./0009-deployments-releases-and-compatibility.md)
- [check-docs.md](../../tools/docs-check/docs/check-docs.md)
- [releases.md](../../tools/releases/docs/releases.md)
- [plan-e2e.md](../../tools/test-plan/docs/plan-e2e.md)
- [validation.md](../../tools/projects/docs/validation.md)
- [local-backend.md](../../tools/local-backend/docs/local-backend.md)
- [deployment.md](../deployment.md)
- `tools/shared/`
- `tools/check-tool-module-size.mjs`
- `tools/docs-check/check-docs.mjs`
- `tools/releases/release-validation.mjs`
- `tools/releases/release-state.mjs`
- `tools/deploy/widget-selection.mjs`
- `tools/deploy/resolve-widget-deployment.mjs`
- `tools/deploy/deploy-widgets.mjs`
- `tools/test-plan/plan-e2e.mjs`
- `tools/local-backend/composition-state.mjs`
- `tools/local-backend/widget-lifecycle.mjs`
- `tools/projects/pilot-measurements.mjs`
