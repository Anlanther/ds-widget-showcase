import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildCodeownersContent, validateCodeowners } from "./codeowners.mjs";
import { validateProjectRecord } from "./project-record-validation.mjs";
import { validateSharedPackageRegistry } from "./shared-package-validation.mjs";
import { TEAM_HANDLE_PREFIX } from "./team-validation.mjs";

export const DEFAULT_WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);
export { TEAM_HANDLE_PREFIX, validateProjectRecord };
export { buildCodeownersContent, validateCodeowners };

export function readProjectRegistry(workspaceRoot = DEFAULT_WORKSPACE_ROOT) {
    const registryDirectory = path.join(
        workspaceRoot,
        "configuration",
        "projects",
    );
    const errors = [];
    const registry = new Map();
    if (!fs.existsSync(registryDirectory)) {
        return {
            registry,
            errors: ["configuration/projects directory is missing."],
        };
    }
    const files = fs
        .readdirSync(registryDirectory)
        .filter((name) => name.endsWith(".json"))
        .sort();
    if (files.length === 0) {
        errors.push("configuration/projects has no project records.");
    }
    for (const fileName of files) {
        const filePath = path.join(registryDirectory, fileName);
        let record;
        try {
            record = JSON.parse(fs.readFileSync(filePath, "utf8"));
        } catch (error) {
            errors.push(
                `configuration/projects/${fileName} is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
            );
            continue;
        }
        const recordErrors = validateProjectRecord(
            record,
            fileName,
            workspaceRoot,
        );
        for (const error of recordErrors) {
            errors.push(`configuration/projects/${fileName}: ${error}`);
        }
        if (recordErrors.length === 0) {
            registry.set(record.projectId, record);
        }
    }
    errors.push(...validateSharedPackageRegistry(registry));
    return { registry, errors };
}

export function loadProjectRegistry(workspaceRoot = DEFAULT_WORKSPACE_ROOT) {
    const { registry, errors } = readProjectRegistry(workspaceRoot);
    if (errors.length > 0) {
        throw new Error(
            `Project registry is invalid:\n- ${errors.join("\n- ")}`,
        );
    }
    return registry;
}
