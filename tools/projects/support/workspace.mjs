import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isNonEmptyString } from "../../shared/validation/validation.mjs";

export const DEFAULT_WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../..",
);

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function isKebabCase(value) {
    return typeof value === "string" && KEBAB_CASE.test(value);
}

export function parseJson(text, label) {
    try {
        return { value: JSON.parse(text), errors: [] };
    } catch (error) {
        return {
            value: undefined,
            errors: [
                `${label} is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
            ],
        };
    }
}

export function readJsonFile(workspaceRoot, relativePath) {
    const filePath = path.join(workspaceRoot, relativePath);
    if (!fs.existsSync(filePath)) {
        return { value: undefined, errors: [`${relativePath} is missing.`] };
    }
    return parseJson(fs.readFileSync(filePath, "utf8"), relativePath);
}

export function fileExists(workspaceRoot, relativePath) {
    return (
        isNonEmptyString(relativePath) &&
        fs.existsSync(path.join(workspaceRoot, relativePath))
    );
}

export function releaseFileExists(workspaceRoot, projectId, releaseId) {
    return (
        isNonEmptyString(projectId) &&
        isNonEmptyString(releaseId) &&
        fileExists(
            workspaceRoot,
            `configuration/releases/${projectId}/${releaseId}.json`,
        )
    );
}
