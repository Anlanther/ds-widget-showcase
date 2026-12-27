---
name: pr-helper
description: Writes concise pull request descriptions from a PR or branch diff using a one-to-three-sentence summary and detailed change bullets. Use when asked to draft or improve a PR description.
---

This skill owns evidence-based pull request descriptions in the repository's two-section format.

1. Inspect the provided PR or current branch changes before drafting. Use `gh pr view` and `gh pr diff` for a PR; if the diff is too large, inspect its file list and the relevant changes in manageable groups.
2. Base every statement on the inspected changes. Describe the intent and meaningful implementation details, including tests or documentation only when they changed.
3. Return the description in one fenced Markdown code block with exactly these sections:
   - `## Summary`: one to three concise sentences.
   - `## Changes in Detail`: concise bullets describing the notable changes.
4. Omit unchanged or speculative details, and do not add sections unless the user requests them.
5. Before responding, verify the section names, sentence count, bullet format, and factual claims against the inspected changes. Report only if the requested description cannot be grounded in available changes.
