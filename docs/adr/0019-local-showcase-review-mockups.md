# ADR 0019: Local Showcase Review Mockups

## Status

Accepted

## Date

2027-01-01

## Scope

- `agent-skills`
- `app-composition`
- `documentation`
- `design-review`

## Context

Teams often bring a self-contained HTML prototype or workflow prompt and need quick feedback from non-technical reviewers before showcase implementation starts.
The existing `app-creator` port flow analyses the source and produces an App Plan and GAP register, but no visual artifact that shows how the requirement would appear with showcase shell, workspaces, widgets, tokens, permissions and mock data.
Restyling or sharing the original HTML prototype misrepresents showcase behavior and invites copying its markup, CSS and scripts into the platform.
A review mockup needs to be edited by the requester, shared offline with reviewers, and then passed as a single file to another chat for implementation without losing the mapping back to showcase concepts.
The repository already ignores `/demo`, so a local mockup folder can exist without ownership records, docs indexes or release obligations.
`showcase-rubric` audits source-controlled showcase changes and assumes ownership, services, Storybook, tests and docs that do not apply to a local mockup.

## Decision

- Extend `app-creator` rather than create a new skill, because mockup generation and approved-mockup implementation share triggers, input extraction, showcase translation and the GAP register with the existing HTML-port flow.
- Add a generate-mockup mode and an implement-approved-mockup mode to `app-creator`, plus `references/mockup-and-handoff.md` and the `templates/mockup-scaffold.html` and `templates/mockup-handoff.md` templates.
- Generate mockups only under `/demo/<slug>/`: `index.html` as the editable working draft, `generated.html` as the untouched generated baseline and `handoff.md` as the readable handoff sidecar.
- Embed the canonical machine-readable brief in `index.html` as `<script type="application/json" id="showcase-handoff">`, covering provenance, app, workspaces, widgets, entities, interop, host commands, permissions, mock-only affordances, GAPs and acceptance criteria.
- Make mockups single self-contained HTML files that open offline and use current token values from `libs/design-system/tokens/tokens.css`, showcase workspace layout rules and clearly labeled host-owned chrome approximations.
- Treat the visible mockup and copy as authoritative for approved requirements and the brief as authoritative for structural mapping; raise conflicts instead of resolving them silently.
- Never overwrite manual edits in `/demo/<slug>/index.html` silently; diff against `generated.html` and ask before regenerating or merging.
- Implement approved mockups through `app-creator` planning and confirmation, re-verify the brief against live widget inventory, messages, services, policies, tokens and layout rules, and never copy mockup HTML, CSS or scripts into showcase.
- Use `showcase-rubric` rule IDs as mockup checks but run the full rubric only on the implemented showcase change.
- Keep `/demo` uncommitted and unindexed; committed docs, app documents and source code do not link to or depend on its files.
- Update `docs/agent-skills.md` and the `AGENTS.md` topic row to route review mockups to `app-creator`.

## Alternatives considered

- **Create a dedicated mockup skill** - rejected because it would duplicate `app-creator` input extraction, platform mapping, GAP taxonomy and layout rules, and the implementation handoff would still return to `app-creator`.
- **Commit mockups under a source-controlled demo folder** - rejected because the mockup would duplicate showcase UI outside the platform, accumulate ownership, docs, index and cleanup obligations, drift from real widgets and tokens, and risk being copied into implementation.
- **Rely on Storybook stories or a real showcase sandbox app** - useful for component and app demos after implementation, but both require showcase work before review, do not accept an arbitrary external HTML draft, and are not as easy to share with non-technical reviewers as a single offline file.
- **Run `showcase-rubric` on the mockup** - rejected because rubric dimensions assume source-controlled code, ownership records, Storybook, tests and services that do not apply to a local approval artifact.
- **Keep the handoff only in chat history or only in a sidecar file** - rejected because a single HTML file is what gets passed to the next chat; embedding the brief keeps the mapping with the artifact, with the sidecar as a readable mirror.
- **Keep mockup generation separate from the implementation skill** - rejected because implementation must re-plan, re-confirm and re-verify against the live repository instead of treating the mockup as code to copy.

## Consequences

- `app-creator` owns the full review loop from external HTML or prompt to local mockup, iteration and approved-mockup implementation.
- `/demo` remains gitignored scratch space with no ownership, docs index, validation or release obligations.
- Reviewers get a clean showcase-shaped preview with mock data, while maintainers get a structured brief with widget mapping, permissions, mock-only affordances and GAPs.
- Manual copy edits survive regeneration through baseline diffing and explicit confirmation.
- The second chat must still produce a plan and GAP register and stop for confirmation; the mockup is not a shortcut around governance.
- Mockup accuracy depends on reading current tokens and widget inventory at generation time, and implementation re-verifies all mapping because mockups are approximations.
- `showcase-rubric` stays focused on implemented changes and is not changed by this decision.

## References

- [ADR 0002](./0002-design-system-tokens-styling-and-accents.md)
- [ADR 0006](./0006-showcase-shell-workbench-and-mobile.md)
- [ADR 0017](./0017-conformance-rubric-and-showcase-host-manager.md)
- [agent-skills.md](../agent-skills.md)
- [platform-architecture.md](../platform-architecture.md)
- [repository-structure.md](../repository-structure.md)
- `.agents/skills/app-creator/SKILL.md`
- `.agents/skills/app-creator/references/mockup-and-handoff.md`
- `.agents/skills/app-creator/references/gap-analysis.md`
- `libs/design-system/tokens/tokens.css`
- `.gitignore`
