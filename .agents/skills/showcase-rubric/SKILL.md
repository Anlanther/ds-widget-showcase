---
name: showcase-rubric
description: Audits an app, workspace, widget, shared library, service, tool or docs change against showcase architecture and definition-of-done rules. Scores each rubric dimension out of 10 with evidence, flags duplication and bespoke logic, verifies documentation, placement and Storybook, and turns needed core-owned work into scalable, unique core requests. Use at end of development, before opening a pull request, when reviewing conformance, or when deciding whether a capability belongs in core.
---

# Showcase Rubric

This skill owns end-of-development conformance audit, rubric scoring, and core or owner request drafting.
The guiding principle is to report evidence-backed findings and delegate all fixes to the owning skills; this skill does not edit code, configuration or documentation.

Load this skill when an app, workspace, widget, shared library, service, tooling or docs change is finished or under review.
Non-core developers use it to stay inside their project or domain paths and prepare core requests instead of editing core-owned paths.

## Inputs and boundaries

- Input: target path, app, workspace or widget name, or current branch diff against a base branch, plus the developer's project or team when it cannot be inferred.
- Output: an audit report with per-dimension scores out of 10, an overall score and readiness, findings, core and owner requests, checks run and skipped, and ordered next actions.
- Report only by default; do not edit files while auditing.
- After the user confirms fixes, delegate to the named owner skills and only touch paths the developer's team is allowed to edit.
- Follow existing owner skills and authority documents; do not duplicate or override their rules.
- Use `skill-writer` when changing this skill or another skill.

## Ownership classification

Classify every changed path before scoring:

- Owned: paths the developer's project or team owns in `.github/CODEOWNERS`, `configuration/projects/<project-id>.json` maintainers and `sharedPackages` records.
- Other owner: paths owned by a different project, team or shared package maintainer.
- Core-owned: paths owned by core, including `apps/showcase`, core libraries and contracts, `tools/`, root docs and ADRs, `.github/` and shared platform configuration.

If the developer's team is not obvious, ask once and record the assumption in the report.
If the actor is the core team, record that and treat core-owned edits as normal review findings rather than boundary blockers.
Non-core edits to core-owned paths are blockers and must produce a core request.
Edits to another owner's paths produce an owner request, not a core request.

## Index

Read only the files a step needs.

| File | Read when |
| --- | --- |
| `references/rubric.md` | Always, before inspecting or scoring a change. |
| `references/scoring.md` | Calculating dimension and overall scores, caps and readiness. |
| `references/core-requests.md` | A boundary violation, missing platform capability, or core or owner request needs to be drafted. |
| `references/reuse-and-bespoke.md` | Inspecting duplication, near-duplicate components, borrowed host behavior or bespoke logic. |
| `references/checks-by-scope.md` | Choosing automated checks and deciding which checks are required or expensive. |
| `templates/audit-report.md` | Writing the final report. |
| `templates/core-request.md` | Writing each core request. |

## 1. Resolve scope and actor

1. Determine the changed paths from the user's target or the branch diff against the requested base, defaulting to `origin/main` only when the user agrees.
2. Identify the owning project or domain and the developer's team from `AGENTS.md`, project records, CODEOWNERS and the user's context.
3. Ask one question if the actor team or base scope is genuinely ambiguous; otherwise state the assumption in the report.
4. List the touched artifact areas: app, workspace, widget remote, shared widget package, design system package, service, interop, host, tools, docs, Storybook or tests.

## 2. Classify ownership and prepare escalations

1. Compare changed paths with CODEOWNERS, project records and `sharedPackages` records to classify owned, other-owner and core-owned paths.
2. Record any non-core core-owned edit as a blocker and start a core request; do not treat a local workaround as a substitute.
3. Record any edit in another team's code or shared package as an owner request.
4. Keep local or domain findings separate from requests that belong in core or another team's package.

## 3. Run checks by scope

Open `references/checks-by-scope.md` and run the cheap, relevant checks first.
Ask before expensive validation such as full workspace lint or build, Storybook builds, visual tests or full affected E2E.
Record every exact command, pass or fail result and skipped check.
A failing required check is a blocker; a skipped required check is unverified and caps its dimension at 8.

## 4. Inspect rules and duplication

1. Open `references/rubric.md` and inspect every applicable dimension and rule.
2. Record findings with rule ID, severity, `path:line` or path evidence, the violated authority and the owner skill that fixes it.
3. Deduplicate single rules across dimensions; assign a finding to its primary dimension and note secondary references.
4. Open `references/reuse-and-bespoke.md` and search for duplication, copied components, reimplemented host behavior, duplicated helpers, constants, message strings, fixtures and styles.
5. Report candidates for reuse, promotion to `libs/widget-kit` or the design system, a domain service, keep-local with rationale, or a core request.
6. Mark rules and dimensions that do not apply to the scope as N/A with the reason.

## 5. Draft core and owner requests

Open `references/core-requests.md` when a core or owner request is needed.
Search existing showcase features and cite the paths checked; do not propose a parallel feature when an existing one can be extended.
Verify the reasonable, scalable and unique bar before including a request.
Use `templates/core-request.md` for each ready request.
Name `showcase-host-manager` as the implementation owner when the request needs core-owned host work, alongside the relevant contract owner skill.
If a request fails the bar, reclassify it as an owner request, a shared-package proposal, or a local recommendation with rationale.

## 6. Score

Open `references/scoring.md` and calculate every applicable dimension score with visible arithmetic.
Apply severity deductions, blocker caps, skipped-check caps and the core boundary cap exactly.
Exclude N/A dimensions from the overall average and round the overall score to one decimal.
Set readiness and report a core escalation flag separately from the score.

## 7. Write the report

Open `templates/audit-report.md` and include:

- Scope, actor project or team, base and assumptions.
- Overall readiness, overall score, dimension count and core escalation flag.
- A scorecard table with dimension, score, deductions or caps and evidence.
- Findings grouped by severity with rule ID, location, evidence, authority and fix owner skill.
- Core requests, owner requests and local recommendations.
- Checks run and skipped with exact commands.
- Ordered, actionable next steps and the owner skills for each fix.

## 8. Offer fixes

Do not edit files during the audit.
If the user asks for fixes, delegate to the owning skills from the report and only edit paths the developer's team owns.
If fixes were applied, offer to rerun the rubric for the touched scope.

## Check before reporting

1. The scope and actor assumption are explicit.
2. Every finding cites an authority and a path or command result.
3. Every score shows its arithmetic and caps.
4. Every core request has scale and uniqueness evidence and a clear alternative analysis.
5. Skipped checks are named with exact commands, and no unverified check is marked passed.
6. No em dashes or malformed Markdown were introduced.
