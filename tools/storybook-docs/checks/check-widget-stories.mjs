import fs from "node:fs";
import path from "node:path";
import { missingWidgetStoryExports } from "../rules/storybook-conventions.mjs";
import { extractStoryExports } from "../support/source-parsing.mjs";
import { discoverWidgets, toPosixPath } from "../support/workspace-files.mjs";

export function checkWidgetStories(workspaceRoot, errors) {
    for (const widget of discoverWidgets(workspaceRoot)) {
        const storyFile = path.join(
            widget.root,
            "storybook",
            `${widget.name}.stories.ts`,
        );
        const relativeStoryFile = toPosixPath(
            path.relative(workspaceRoot, storyFile),
        );
        if (!fs.existsSync(storyFile)) {
            errors.push({
                file: relativeStoryFile,
                line: 1,
                message: "Widget story file is missing.",
            });
            continue;
        }
        const source = fs.readFileSync(storyFile, "utf8");
        const exported = extractStoryExports(source);
        const missing = missingWidgetStoryExports(exported);
        if (missing.length > 0) {
            errors.push({
                file: relativeStoryFile,
                line: 1,
                message: `Widget story file is missing required story exports: ${missing.join(", ")}.`,
            });
        }
    }
}
