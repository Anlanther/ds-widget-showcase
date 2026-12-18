# Anlanther's Agent Instructions

These are common instructions for agents used in all of Anlanther's projects.

## Writing and Formatting

- Never use the em dash "–". Use plain dash "-" instead.
- When writing or substantially editing long Markdown files, put each full sentence on its own line.
- Preserve normal Markdown structure, but avoid wrapping multiple sentences onto one physical line.
- When writing commit messages, NEVER auto-add your agent name as co-author.
- Never manually modify CHANGELOG.md files or any files that are marked as auto-generated.
- When a file being actively edited on exceeds 500 lines long, review the entire file and using SOLID as well and taking into account composability, break up the file accordingly.

## Technical Decisions

- When making technical decisions, do not give much weight to development cost. Instead, prefer quality, simplicity, robustness, scalability, and long term maintainability.

## Testing and Engineering Quality

- When doing bug fixes, always start with reproducing the bug in an E2E setting as closely aligned with how an end use. This makes sure you find the real problem so your fix will actually solve it.
- When end-to-end testing a product, be picky about the UI you see and be obsessed with pixel perfection. If something clearly looks off, even if it is not directly related to what you are doing, try to get it fixed along
- Apply that same high standard to engineering excellence: lint, test failures, and test flakiness. If you see one, even if it is not caused by what you are working on right now, still get it fixed.

## Devcontainer and Networked Commands

- Before running, documenting, or generating commands that start a server, host, preview, Storybook, or any other network-facing process, read `.devcontainer/devcontainer.json`.
- In a devcontainer, every port that the browser on the host opens through `localhost` must be listed in `forwardPorts`, even when the process binds `0.0.0.0` inside the container.
- When adding or generating an app, widget remote, or other served service, update `.devcontainer/devcontainer.json` `forwardPorts` alongside the manifest and project configuration, and keep generators that assign ports in sync.
- Verify local URLs and cross-origin remote entries from the host side of the devcontainer, not only from inside the container.

## Project Discovery and Documentation

- Read the project's `README.md` first to understand the project and its conventions if background is needed.
- When the README points to a documentation index (usually `docs/index.md`), consult that index to find relevant docs, and only open the specific documents it lists as needed for the task.
- In a monorepo, when a prompt needs app or library context, read that package's `README.md` and the docs it links instead of scanning the whole repo.
- When the project has task-specific instructions under `.github/instructions/` (for example `angular-instructions.md`), check that directory conditionally and read the relevant file when the current task touches its technology or concern, then follow it in addition to these general guidelines.
