import fs from "node:fs";
import path from "node:path";
import {
    DEFAULT_WORKSPACE_ROOT,
    parseJson,
} from "../support/workspace.mjs";
import {
    validateProjectRecord,
    validateSharedPackageRegistry,
} from "./project-validation.mjs";

export function hasProject(registry, projectId) {
    return registry instanceof Map
        ? registry.has(projectId)
        : Object.hasOwn(registry ?? {}, projectId);
}

export function listIntegrationSuitePaths(record) {
    const paths = new Set();
    for (const suite of record?.e2eSuites ?? []) {
        if (suite.integration === true) {
            for (const spec of suite.specs ?? []) paths.add(spec);
        }
    }
    return [...paths];
}

function listRootSpecFiles(workspaceRoot) {
    const results = [];
    const testsRoot = path.join(workspaceRoot, "tests");
    if (!fs.existsSync(testsRoot)) return results;
    const walk = (directory) => {
        for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
            if (entry.name === "node_modules") continue;
            const entryPath = path.join(directory, entry.name);
            if (entry.isDirectory()) {
                walk(entryPath);
            } else if (entry.isFile() && entry.name.endsWith(".spec.ts")) {
                results.push(
                    path.relative(workspaceRoot, entryPath).split(path.sep).join("/"),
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
            const file = `configuration/projects/${record.projectId}.json`;
            const existingSuite = suiteDefinitions.get(suite.suiteId);
            if (existingSuite && existingSuite.descriptor !== descriptor) {
                errors.push(
                    `${file}: suiteId "${suite.suiteId}" conflicts with its definition in ${existingSuite.owner}.`,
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
                        `${file}: spec "${spec}" conflicts with its suite definition in ${existing.owner}.`,
                    );
                } else if (!existing) {
                    assignments.set(spec, { descriptor, owner: record.projectId });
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
    const registryDirectory = path.join(workspaceRoot, "configuration", "projects");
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
        const label = `configuration/projects/${fileName}`;
        const parsed = parseJson(
            fs.readFileSync(path.join(registryDirectory, fileName), "utf8"),
            label,
        );
        errors.push(...parsed.errors);
        if (parsed.value === undefined) continue;
        const recordErrors = validateProjectRecord(parsed.value, fileName, workspaceRoot);
        errors.push(...recordErrors.map((error) => `${label}: ${error}`));
        if (recordErrors.length === 0) {
            registry.set(parsed.value.projectId, parsed.value);
        }
    }
    errors.push(...validateSharedPackageRegistry(registry));
    errors.push(...validateProjectE2eCatalog(registry, workspaceRoot));
    return { registry, errors };
}

export function loadProjectRegistry(workspaceRoot = DEFAULT_WORKSPACE_ROOT) {
    const { registry, errors } = readProjectRegistry(workspaceRoot);
    if (errors.length > 0) {
        throw new Error(`Project registry is invalid:\n- ${errors.join("\n- ")}`);
    }
    return registry;
}

export function checkSharedPackageCoverage(workspaceRoot, registry) {
    const errors = [];
    const widgetKitRoot = path.join(workspaceRoot, "libs", "widget-kit");
    const registered = new Set(
        Array.from(registry.values()).flatMap((record) =>
            (record.sharedPackages ?? []).map((sharedPackage) => sharedPackage.path),
        ),
    );
    if (!fs.existsSync(widgetKitRoot)) return errors;
    for (const entry of fs
        .readdirSync(widgetKitRoot, { withFileTypes: true })
        .filter((candidate) => candidate.isDirectory())
        .sort((a, b) => a.name.localeCompare(b.name))) {
        const relativePath = `libs/widget-kit/${entry.name}`;
        if (
            fs.existsSync(path.join(widgetKitRoot, entry.name, "project.json")) &&
            !registered.has(relativePath)
        ) {
            errors.push(
                `${relativePath}: widget-kit package must be recorded in a project record sharedPackages entry.`,
            );
        }
    }
    return errors;
}
