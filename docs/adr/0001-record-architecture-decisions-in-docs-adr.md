# ADR 0001: Record Architecture Decisions in docs/adr

## Status

Accepted

## Date

2026-12-18

## Scope

- `repository`
- `documentation`
- `agent-workflow`

## Context

Architectural choices in this workspace were discussed across many agent threads and were only partially reflected in implementation docs.
Debates raised rejected options such as NgRx versus signals, domain packages versus secondary entry points, and individual widget ports versus a local gateway.
Without a durable decision record, the rationale and rejected alternatives are lost once the work is committed.

## Decision

Record significant technical decisions and debates as numbered Architecture Decision Records in `docs/adr/`.
Each record follows the `adr-creator` skill format and includes context, decision, alternatives considered, consequences, and references.
Keep one record per decision topic and update or consolidate the existing record when a later decision changes or extends the same topic instead of adding overlapping records.
Number records sequentially with four-digit prefixes and keep published numbers stable.
Use the status lifecycle defined by the `adr-creator` skill: `Proposed`, `Accepted`, `Superseded`, and `Deprecated`.
Supersede a record only when a distinct replacement decision has its own topic.
Update the `## ADR` group in [../index.md](../index.md) whenever a record is added, consolidated, or changed.

## Alternatives considered

- **Keep decisions only in implementation docs** - rejected because implementation docs change with code and do not retain rejected alternatives or debate history.
- **Record decisions in commit messages only** - rejected because commit history is hard to search and does not provide a stable decision index.
- **Maintain a separate wiki** - rejected because it drifts from the repository and cannot be reviewed alongside code changes.
- **Record decisions inline as code comments** - rejected because architectural decisions span packages and belong outside individual source files.

## Consequences

- Significant decisions and debates must be written down before or alongside implementation.
- Readers can understand why the workspace is shaped the way it is without replaying chat history.
- Agents and contributors get an explicit rule in `AGENTS.md` to follow.
- Related decisions stay in one record per topic instead of accumulating overlapping records.
- The root `docs/index.md` must stay in sync with the ADR folder.

## References

- [adr-creator skill](../../.agents/skills/adr-creator/SKILL.md)
- [../index.md](../index.md)
- `AGENTS.md` Architecture Decision Records section
