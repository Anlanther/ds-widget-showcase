---
name: instructions-writer
description: Writes and tightens the text of agent instructions such as AGENTS.md, .github/instructions/*.md, copilot-instructions, and skill bodies so every line is concise, specific, and actually changes agent behavior. Use when drafting, editing, trimming, or reviewing guidance meant to steer an AI agent.
---

# Instructions Writer

This skill owns the wording of agent-facing guidance.
Its guiding principle: an instruction earns its place only if it changes what the agent does.

Decide what to say before deciding how to say it, then cut until only behavior-changing text remains.

Every path in this skill is relative to the project root.
All instructions are written in imperative voice, addressed to the agent running them.

---

## Boundary with skill-writer

`skill-writer` decides whether a capability belongs in a skill at all: inventorying, creating, splitting, deleting, and the skill file format and frontmatter.
This skill owns the prose itself, wherever it lives: `AGENTS.md`, `.github/instructions/*.md`, `copilot-instructions`, a skill body, or a rule inside any of them.

- When the task is "create or place a skill", defer the placement decision to `skill-writer`, then use this skill to write the content.
- When the task is "make this instruction better", stay here and do not touch skill inventory.
- Do not duplicate `skill-writer`'s frontmatter rules; apply them only when this skill writes a skill body.

---

## What makes an instruction effective

Hold every line to these bars.

**Behavior-changing**

- If the agent would already do it by default, cut it.
- Encode only project-specific decisions, non-obvious constraints, and corrections to mistakes an agent actually makes.
- Skip generic best practices the model already knows ("write clean code", "handle errors").

**Specific and testable**

- Prefer concrete commands, paths, thresholds, and examples over adjectives.
- Every instruction should survive the question "how would I verify the agent complied?".
- If it cannot be verified, either make it concrete or delete it.

**Unambiguous**

- One rule per bullet.
- Separate independent rules that got fused into one sentence.
- State applicability: which files, technology, or task type the rule covers.

**Consistent**

- No instruction may contradict another.
- Do not leave a rule that points at something that no longer exists (a file, script, or tool).
- Resolve conflicts rather than stacking exceptions on top of them.

---

## Write the instruction

### Step 1: Fix the audience and trigger

State who the instruction is for and when it applies before writing a word.
Note whether it is always-on project guidance (`AGENTS.md`), scoped task guidance (`.github/instructions/*-instructions.md`), or on-demand (a skill body).
Applicability drives both placement and phrasing.

### Step 2: List the behaviors to change, then trim the list

Write the concrete behaviors the agent should adopt or avoid.
For each one ask "would the agent do this anyway?".
Delete the ones it would.
This list, not inspiration, is what the instruction should contain.

### Step 3: Draft as imperative bullets

- Start each bullet with a verb: "Use", "Prefer", "Run", "Do not", "Always", "Never".
- Keep bullets short and single-purpose.
- Group bullets under headings by concern, not by order of discovery.
- Put the highest-impact constraints in the first group.

### Step 4: Add an example only where ambiguity remains

Use a do/don't pair when a rule could be read more than one way.
Do not add examples for rules that are already unambiguous; they add length without changing behavior.

### Step 5: Cut

- Delete restatements, hedges, and filler openers ("It is important to note that...", "Generally speaking...").
- Merge duplicate rules into one.
- Replace a stack of adjectives with one precise word or a number.
- Drop ceremony and meta-commentary about the instruction itself.
- Re-read every line and remove anything that would not survive Step 2's test.

---

## Concision and tone rules

- Use plain dashes, never em dashes.
- Put each full sentence on its own line in longer Markdown, keeping normal structure.
- Prefer positive guidance (what to do) over a wall of prohibitions; reserve MUST and NEVER for hard constraints, and do not overuse them.
- Do not hedge a real requirement with "should" or "try to"; state it.
- Match the tone, heading depth, and bullet style of the surrounding instructions.
- Keep the term for a concept consistent throughout; do not introduce synonyms for the same thing.

---

## Examples

Vague to effective:

| Before                                                         | After                                                             |
| -------------------------------------------------------------- | ----------------------------------------------------------------- |
| Try to keep functions reasonably small.                        | Keep functions under about 40 lines; extract helpers beyond that. |
| Write good tests.                                              | Add a failing test that reproduces the bug before fixing it.      |
| It is generally recommended to avoid the any type if possible. | Do not use `any`; use `unknown` when the type is uncertain.       |
| Follow best practices for state management.                    | Use signals for local state and `computed()` for derived state.   |
| Be careful with imports.                                       | Use paths relative to the component file for external templates.  |

Cut on sight:

- "Always strive to write clean, maintainable, readable code."
- "Remember to keep in mind that quality matters."
- "You should consider perhaps looking at the docs."
- Any rule the agent already follows without being told.

---

## Where instructions live in this repo

- Edit `AGENTS.md` at the repo root for always-on guidance and `.github/instructions/<topic>-instructions.md` for scoped guidance; both are the files agents read, with no sync step or generated copy.
- Keep `.github/copilot-instructions.md` a short pointer to `AGENTS.md` and `.github/instructions/`; edit it only when that routing changes.
- Skill bodies live in `.agents/skills/<name>/SKILL.md`; `.github/skills` is a symlink to `.agents/skills`, so edit only the `.agents` path.
- Add a new scoped file only when a rule applies to one technology or concern, and name it in `AGENTS.md`; otherwise the rule belongs in `AGENTS.md`.

---

## Validate

Before finishing, verify:

1. Every remaining line would change agent behavior; nothing restates a default or a generic best practice.
2. Every instruction is specific enough to verify compliance.
3. Each bullet holds exactly one rule.
4. Applicability (files, technology, task type) is explicit where it matters.
5. No two instructions contradict, and none reference missing files, scripts, or tools.
6. Ambiguous rules have a do/don't example; unambiguous ones do not.
7. Tone, heading depth, and bullet style match the surrounding instructions.
8. No em dashes, and each full sentence sits on its own line.
9. Editing the file agents actually read (`AGENTS.md`, `.github/instructions/*.md`, `.agents/skills/*/SKILL.md`), not a duplicate or generated copy.

## Report to the user

Give a short summary that explains the writing decisions, not just the diff:

- What the instruction is for and where it applies.
- Which behaviors you kept because they change agent behavior, and which lines you cut because the agent already does them.
- Any contradiction, missing reference, or vague rule you resolved or flagged.
- Where you wrote or edited it, and whether `AGENTS.md` needs a new routing entry for a new scoped file.

---

## Common failure modes to fix on sight

- **Vague qualifiers** ("appropriately", "reasonably", "as needed") with no concrete meaning.
- **Restating model knowledge**: generic advice the agent already follows.
- **Compounds**: two rules fused in one bullet, hiding the second.
- **Buried constraints**: hard rules lost mid-paragraph; promote them.
- **Hedged requirements**: "should" used where the rule is mandatory.
- **Unverifiable demands**: goals with no observable pass or fail.
- **Unscoped rules**: guidance that never says which files or tasks it covers.
- **Stale pointers**: references to files, scripts, or tools that no longer exist.
- **Duplication**: the same rule stated in two places that will drift apart.
