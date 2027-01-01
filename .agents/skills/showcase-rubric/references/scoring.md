# Scoring

This file defines how `showcase-rubric` turns rule findings into dimension scores and readiness.
Use the rule severities and rule IDs from `references/rubric.md`.

## Applicability

- A dimension is applicable when the scope includes artifacts it governs.
- Mark a dimension N/A when no artifact in scope is governed by it and state the reason.
- Mark individual rules N/A when their condition cannot occur in this scope.
- Exclude N/A dimensions from the overall average.
- Do not mark a dimension N/A just because no findings were found.
- An applicable clean dimension scores 10 when its required checks ran and passed.

## Dimension score

Start every applicable dimension at 10 and apply one deduction per violated rule.

| Finding | Effect |
| --- | --- |
| Warning | -2 |
| Suggestion | -1 |
| Blocker | Cap the dimension at 2 |
| Two or more blockers | Cap the dimension at 1 |
| Failing required automated check | Counts as a blocker |
| Required automated check not run | Cap the dimension at 8 and mark unverified |
| Non-core edit to a core-owned path | Cap Core boundary and ownership at 1 and set readiness to Not ready |

Rules:

- Apply each rule's deduction once per dimension regardless of how many occurrences are found.
- Count occurrences and list them as evidence.
- Clamp the final score between 0 and 10.
- Use the most restrictive cap when several apply.
- Use the primary dimension for a finding and cross-reference it elsewhere instead of deducting it twice.
- Do not deduct a finding without an authority and evidence; report it as an observation instead.

## Overall score and readiness

`overall = arithmetic mean of applicable dimension scores`, rounded to one decimal.

| Readiness | Condition |
| --- | --- |
| Ready | No blockers and overall >= 8 |
| Ready with follow-ups | No blockers and 6 <= overall < 8 |
| Not ready | Any blocker or overall < 6 |
| Core escalation pending | One or more core requests are needed; report as a separate flag |

Rules:

- A core request does not lower the score by itself.
- A core escalation becomes a blocker when the team's code edits a core-owned path, duplicates core behavior, or cannot work without the missing capability and has no agreed workaround.
- Report readiness, overall score and core escalation separately; do not hide a blocker behind a high average.

## Required reporting

For each dimension show:

- Score out of 10.
- Arithmetic and caps.
- Findings linked by rule ID.
- Commands run or skipped and files inspected.
- N/A reason when not applicable.

Examples:

- `Documentation: 8/10 = 10 - 2 (DOC-1 missing index row), capped at 8 (docs:check not run)`.
- `Reuse and bespoke logic: 6/10 = 10 - 2 (REUSE-1 duplicated host dialog) - 2 (REUSE-3 local date formatting)`.
- `Core boundary and ownership: 1/10, capped because a non-core change edited apps/showcase/...`.
- `Storybook: 10/10 = no findings; all required checks passed`.

## Quantitative summary

Include these counts in the report:

- Dimensions scored and dimensions N/A.
- Overall score and readiness.
- Blockers, warnings and suggestions.
- Core requests and owner requests.
- Checks run and checks skipped.
- Rules evaluated and rules N/A.
