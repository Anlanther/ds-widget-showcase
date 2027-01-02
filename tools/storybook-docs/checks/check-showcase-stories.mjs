import fs from "node:fs";
import path from "node:path";
import {
    COMPONENT_STORY_EXEMPTION_CATEGORIES,
    COMPONENT_STORY_EXEMPTIONS,
} from "../rules/component-story-exemptions.mjs";
import {
    SHOWCASE_STORY_TITLE_PREFIX,
    missingDesignSystemStoryHeadings,
    missingShowcaseStoryExports,
} from "../rules/storybook-conventions.mjs";
import {
    extractMetaDescriptionComponent,
    extractMetaTitle,
    extractStoryExports,
} from "../support/source-parsing.mjs";
import { toPosixPath, walkFiles } from "../support/workspace-files.mjs";

const REQUIRED_EXEMPTION_FIELDS = ["reason", "coverage", "owner"];

function isComponentSource(source) {
    return /@Component\s*\(/.test(source);
}

function isRuntimeSource(_filePath, name) {
    return (
        name.endsWith(".ts") &&
        !name.endsWith(".stories.ts") &&
        !name.endsWith(".spec.ts") &&
        !name.endsWith(".test.ts")
    );
}

function validateExemption(entry) {
    const problems = [];
    if (!COMPONENT_STORY_EXEMPTION_CATEGORIES.includes(entry.category)) {
        problems.push(
            `category must be one of ${COMPONENT_STORY_EXEMPTION_CATEGORIES.join(", ")}.`,
        );
    }
    for (const field of REQUIRED_EXEMPTION_FIELDS) {
        if (typeof entry[field] !== "string" || !entry[field].trim()) {
            problems.push(`${field} must be a non-empty string.`);
        }
    }
    return problems;
}

export function checkShowcaseStories(workspaceRoot, errors) {
    const projectRoot = path.join(workspaceRoot, "apps", "showcase");
    const sourceRoot = path.join(projectRoot, "src", "app");
    if (!fs.existsSync(sourceRoot)) {
        return;
    }
    const exemptions = COMPONENT_STORY_EXEMPTIONS.showcase ?? {};
    const componentFiles = walkFiles(sourceRoot, isRuntimeSource).filter(
        (filePath) => isComponentSource(fs.readFileSync(filePath, "utf8")),
    );
    const componentProjectPaths = new Set();

    for (const filePath of componentFiles) {
        const projectRelative = toPosixPath(
            path.relative(projectRoot, filePath),
        );
        componentProjectPaths.add(projectRelative);
        if (exemptions[projectRelative]) {
            continue;
        }
        const storyPath = filePath.replace(/\.ts$/, ".stories.ts");
        const storyRelative = toPosixPath(
            path.relative(workspaceRoot, storyPath),
        );
        if (!fs.existsSync(storyPath)) {
            errors.push({
                file: storyRelative,
                line: 1,
                message: "Showcase component story file is missing.",
            });
            continue;
        }
        const storySource = fs.readFileSync(storyPath, "utf8");
        const title = extractMetaTitle(storySource);
        if (!title.found || !title.value.trim()) {
            errors.push({
                file: storyRelative,
                line: title.line,
                message: "Story meta is missing a title.",
            });
        } else if (!title.value.startsWith(SHOWCASE_STORY_TITLE_PREFIX)) {
            errors.push({
                file: storyRelative,
                line: title.line,
                message: `Story title must start with "${SHOWCASE_STORY_TITLE_PREFIX}".`,
            });
        }
        const description = extractMetaDescriptionComponent(storySource);
        if (!description.found) {
            errors.push({
                file: storyRelative,
                line: 1,
                message:
                    "Story meta is missing parameters.docs.description.component.",
            });
        } else if (!description.value.trim()) {
            errors.push({
                file: storyRelative,
                line: description.line,
                message:
                    "parameters.docs.description.component must not be empty.",
            });
        } else {
            const missing = missingDesignSystemStoryHeadings(description.value);
            if (missing.length > 0) {
                errors.push({
                    file: storyRelative,
                    line: description.line,
                    message: `parameters.docs.description.component is missing required heading(s): ${missing.join(", ")}.`,
                });
            }
        }
        const exported = extractStoryExports(storySource);
        const isDialog = path.basename(filePath).endsWith("-dialog.ts");
        const missingStories = missingShowcaseStoryExports(exported, isDialog);
        if (missingStories.length > 0) {
            errors.push({
                file: storyRelative,
                line: 1,
                message: `Showcase story file is missing required story exports: ${missingStories.join(", ")}.`,
            });
        }
    }

    for (const [projectRelative, exemption] of Object.entries(exemptions)) {
        const exemptionFile = toPosixPath(
            path.join("apps", "showcase", projectRelative),
        );
        const problems = validateExemption(exemption);
        if (!componentProjectPaths.has(projectRelative)) {
            problems.push(
                "does not match an existing showcase @Component file",
            );
        }
        if (problems.length > 0) {
            errors.push({
                file: exemptionFile,
                line: 1,
                message: `Invalid showcase story exemption: ${problems.join(" ")}`,
            });
        }
    }

    const runtimeFiles = walkFiles(
        path.join(projectRoot, "src"),
        isRuntimeSource,
    );
    for (const filePath of runtimeFiles) {
        const source = fs.readFileSync(filePath, "utf8");
        if (
            /from\s+["'](@showcase\/storybook|@storybook\/|storybook\/)/.test(
                source,
            )
        ) {
            errors.push({
                file: toPosixPath(path.relative(workspaceRoot, filePath)),
                line: 1,
                message:
                    "Storybook-only imports must stay in *.stories.ts files.",
            });
        }
    }
}
