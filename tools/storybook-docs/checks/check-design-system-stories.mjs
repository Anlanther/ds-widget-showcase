import path from "node:path";
import {
    missingDesignSystemStoryHeadings,
} from "../rules/storybook-conventions.mjs";
import {
    extractMetaDescriptionComponent,
} from "../support/source-parsing.mjs";
import { toPosixPath, walkFiles } from "../support/workspace-files.mjs";
import fs from "node:fs";

export function checkDesignSystemStories(workspaceRoot, errors) {
    const storyFiles = walkFiles(
        path.join(workspaceRoot, "libs", "design-system"),
        (_filePath, name) => name.endsWith(".stories.ts"),
    );
    for (const storyFile of storyFiles) {
        const relativeFile = toPosixPath(
            path.relative(workspaceRoot, storyFile),
        );
        const source = fs.readFileSync(storyFile, "utf8");
        const description = extractMetaDescriptionComponent(source);
        if (!description.found) {
            errors.push({
                file: relativeFile,
                line: 1,
                message:
                    "Story meta is missing parameters.docs.description.component.",
            });
            continue;
        }
        if (!description.value.trim()) {
            errors.push({
                file: relativeFile,
                line: description.line,
                message:
                    "parameters.docs.description.component must not be empty.",
            });
            continue;
        }
        const missing = missingDesignSystemStoryHeadings(description.value);
        if (missing.length > 0) {
            errors.push({
                file: relativeFile,
                line: description.line,
                message: `parameters.docs.description.component is missing required heading(s): ${missing.join(", ")}.`,
            });
        }
    }
}
