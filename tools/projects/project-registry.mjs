import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildCodeownersContent, validateCodeowners } from "./ownership/codeowners.mjs";
import { validateProjectRecord } from "./records/project-record-validation.mjs";
import { validateSharedPackageRegistry } from "./records/shared-package-validation.mjs";
import { TEAM_HANDLE_PREFIX } from "./ownership/team-validation.mjs";

export const DEFAULT_WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);
export { TEAM_HANDLE_PREFIX, validateProjectRecord };
export { buildCodeownersContent, validateCodeowners };

export function hasProject(registry, projectId) {
    if (registry instanceof Map) {
        return registry.has(projectId);
    }
    return Object.hasOwn(registry ?? {}, projectId);
}

export function listIntegrationSuitePaths(record) {
    const paths = new Set();
    for (const suite of record?.e2eSuites ?? []) {
        if (suite.integration !== true) {
            continue;
        }
        for (const spec of suite.specs ?? []) {
            paths.add(spec);
        }
    }
    return [...paths];
}

function listRootSpecFiles(workspaceRoot) {
    const results = [];
    const testsRoot = path.join(workspaceRoot, "tests");
    if (!fs.existsSync(testsRoot)) {
        return results;
    }
    const walk = (directory) => {
        for (const entry of fs.readdirSync(directory, {
            withFileTypes: true,
        })) {
            if (entry.name === "node_modules") {
                continue;
            }
            const entryPath = path.join(directory, entry.name);
            if (entry.isDirectory()) {
                walk(entryPath);
            } else if (entry.isFile() && entry.name.endsWith(".spec.ts")) {
                results.push(
                    path
                        .relative(workspaceRoot, entryPath)
                        .split(path.sep)
                        .join("/"),
                );
            }
        }
    };
    walk(testsRoot);
    return results.sort();
}

export function validateProjectE2eCatalog(
    registry,
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
) {
    const errors = [];
    const assignments = new Map();
    const suiteDefinitions = new Map();
    for (const record of registry.values()) {
        for (const suite of record.e2eSuites ?? []) {
            const descriptor = JSON.stringify({
                suiteId: suite.suiteId,
                specs: [...suite.specs].sort(),
                config: suite.config,
                tier: suite.tier,
                integration: suite.integration === true,
            });
            const existingSuite = suiteDefinitions.get(suite.suiteId);
            if (existingSuite && existingSuite.descriptor !== descriptor) {
                errors.push(
                    `configuration/projects/${record.projectId}.json: suiteId "${suite.suiteId}" conflicts with its definition in ${existingSuite.owner}.`,
                );
            } else if (!existingSuite) {
                suiteDefinitions.set(suite.suiteId, {
                    descriptor,
                    owner: record.projectId,
                });
            }
            for (const spec of suite.specs) {
                const existing = assignments.get(spec);
                if (existing && existing.descriptor !== descriptor) {
                    errors.push(
                        `configuration/projects/${record.projectId}.json: spec "${spec}" conflicts with its suite definition in ${existing.owner}.`,
                    );
                } else if (!existing) {
                    assignments.set(spec, {
                        descriptor,
                        owner: record.projectId,
                    });
                }
            }
        }
    }
    for (const spec of listRootSpecFiles(workspaceRoot)) {
        if (!assignments.has(spec)) {
            errors.push(
                `Root spec "${spec}" is not assigned to any project record e2eSuites entry.`,
            );
        }
    }
    return errors;
}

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
    errors.push(...validateProjectE2eCatalog(registry, workspaceRoot));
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
