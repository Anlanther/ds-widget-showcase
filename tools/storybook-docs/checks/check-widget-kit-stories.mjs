import fs from "node:fs";
import path from "node:path";
import {
    isValidWidgetKitStoryTitle,
    missingComponentStoryHeadings,
    missingWidgetKitStoryComponents,
    WIDGET_KIT_STORY_TITLE_PREFIX,
} from "../rules/storybook-conventions.mjs";
import {
    extractMetaDescriptionComponent,
    extractMetaTitle,
} from "../support/source-parsing.mjs";
import { discoverPublicComponentFiles } from "../support/widget-kit-components.mjs";
import {
    discoverWidgetKitPackages,
    toPosixPath,
    walkFiles,
} from "../support/workspace-files.mjs";

function storyFileFor(componentFile) {
    const parsed = path.parse(componentFile);
    return path.join(parsed.dir, `${parsed.name}.stories.ts`);
}

function checkComponentStoryCoverage(workspaceRoot, errors) {
    for (const packageEntry of discoverWidgetKitPackages(workspaceRoot)) {
        for (const componentFile of discoverPublicComponentFiles(
            packageEntry.root,
        )) {
            const storyFile = storyFileFor(componentFile.filePath);
            const relativeStoryFile = toPosixPath(
                path.relative(workspaceRoot, storyFile),
            );
            const relativeComponentFile = toPosixPath(
                path.relative(workspaceRoot, componentFile.filePath),
            );
            if (!fs.existsSync(storyFile)) {
                errors.push({
                    file: relativeStoryFile,
                    line: 1,
                    message: `Widget-kit component story file is missing for ${relativeComponentFile}.`,
                });
                continue;
            }
            const source = fs.readFileSync(storyFile, "utf8");
            const missing = missingWidgetKitStoryComponents(
                source,
                componentFile.components,
            );
            if (missing.length > 0) {
                errors.push({
                    file: relativeStoryFile,
                    line: 1,
                    message: `Widget-kit story file is missing coverage for component(s): ${missing.join(", ")}.`,
                });
            }
        }
    }
}

function checkStoryMetadata(workspaceRoot, errors) {
    const storyFiles = walkFiles(
        path.join(workspaceRoot, "libs", "widget-kit"),
        (_filePath, name) => name.endsWith(".stories.ts"),
    );
    for (const storyFile of storyFiles) {
        const relativeFile = toPosixPath(
            path.relative(workspaceRoot, storyFile),
        );
        const source = fs.readFileSync(storyFile, "utf8");
        const title = extractMetaTitle(source);
        if (!title.found || !title.value.trim()) {
            errors.push({
                file: relativeFile,
                line: title.line,
                message: `Widget-kit story meta must set a title starting with "${WIDGET_KIT_STORY_TITLE_PREFIX}".`,
            });
        } else if (!isValidWidgetKitStoryTitle(title.value)) {
            errors.push({
                file: relativeFile,
                line: title.line,
                message: `Widget-kit story title must start with "${WIDGET_KIT_STORY_TITLE_PREFIX}".`,
            });
        }
        const description = extractMetaDescriptionComponent(source);
        if (!description.found) {
            errors.push({
                file: relativeFile,
                line: 1,
                message:
                    "Widget-kit story meta is missing parameters.docs.description.component.",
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
        const missing = missingComponentStoryHeadings(description.value);
        if (missing.length > 0) {
            errors.push({
                file: relativeFile,
                line: description.line,
                message: `parameters.docs.description.component is missing required heading(s): ${missing.join(", ")}.`,
            });
        }
    }
}

function checkRuntimeStorybookImports(workspaceRoot, errors) {
    const importPattern =
        /\bfrom\s+["'](?:@storybook\/|storybook\/|@workspace\/storybook)/;
    for (const packageEntry of discoverWidgetKitPackages(workspaceRoot)) {
        const files = walkFiles(
            path.join(packageEntry.root, "src"),
            (filePath, name) =>
                name.endsWith(".ts") &&
                !/\.stories\.(?:ts|tsx|js|jsx)$/.test(name) &&
                !name.endsWith(".spec.ts") &&
                !name.endsWith(".test.ts") &&
                !filePath.includes(`${path.sep}storybook${path.sep}`),
        );
        for (const file of files) {
            const source = fs.readFileSync(file, "utf8");
            const match = importPattern.exec(source);
            if (!match) {
                continue;
            }
            errors.push({
                file: toPosixPath(path.relative(workspaceRoot, file)),
                line: source.slice(0, match.index).split("\n").length,
                message:
                    "Widget-kit runtime code must not import Storybook packages.",
            });
        }
    }
}

export function checkWidgetKitStories(workspaceRoot, errors) {
    checkComponentStoryCoverage(workspaceRoot, errors);
    checkStoryMetadata(workspaceRoot, errors);
    checkRuntimeStorybookImports(workspaceRoot, errors);
}
