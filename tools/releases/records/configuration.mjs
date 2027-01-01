import fs from "node:fs";
import path from "node:path";
import { loadProjectRegistry } from "../../projects/project-registry.mjs";
import { loadWorkspaceInventory } from "../../projects/widget-inventory.mjs";
import {
    isNonEmptyString,
    isRecord,
} from "../../shared/validation/validation.mjs";
import { DEFAULT_WORKSPACE_ROOT, loadHostProfile } from "./host-profile.mjs";
import {
    validatePointerFixture,
    validateReleaseDescriptor,
} from "../release-validation.mjs";

function directories(workspaceRoot, relativeDirectory) {
    const root = path.join(workspaceRoot, relativeDirectory);
    if (!fs.existsSync(root)) {
        return [];
    }
    return fs
        .readdirSync(root, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => ({
            name: entry.name,
            directory: path.join(root, entry.name),
        }))
        .sort((first, second) => first.name.localeCompare(second.name));
}

function releaseDescriptors(workspaceRoot) {
    return directories(
        workspaceRoot,
        path.join("configuration", "releases"),
    ).flatMap(({ name: projectId, directory }) =>
        fs
            .readdirSync(directory)
            .filter((fileName) => fileName.endsWith(".json"))
            .sort()
            .map((fileName) => {
                const filePath = path.join(directory, fileName);
                try {
                    return {
                        descriptor: JSON.parse(
                            fs.readFileSync(filePath, "utf8"),
                        ),
                        directoryProjectId: projectId,
                        fileName,
                    };
                } catch (error) {
                    return {
                        error: `configuration/releases/${projectId}/${fileName} is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
                        directoryProjectId: projectId,
                        fileName,
                    };
                }
            }),
    );
}

function pointerFixtures(workspaceRoot) {
    return directories(
        workspaceRoot,
        path.join("configuration", "environments"),
    )
        .map(({ name: environment, directory }) => ({
            environment,
            filePath: path.join(directory, "pointers.json"),
        }))
        .filter(({ filePath }) => fs.existsSync(filePath))
        .map(({ environment, filePath }) => {
            try {
                return {
                    environment,
                    fixture: JSON.parse(fs.readFileSync(filePath, "utf8")),
                };
            } catch (error) {
                return {
                    environment,
                    error: `configuration/environments/${environment}/pointers.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
                };
            }
        });
}

function loadDependency(label, fallback, load) {
    try {
        return { value: load(), errors: [] };
    } catch (error) {
        return {
            value: fallback,
            errors: [
                `${label} is invalid: ${error instanceof Error ? error.message : String(error)}`,
            ],
        };
    }
}

export function loadReleaseConfiguration(
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
) {
    const errors = [];
    const inventoryResult = loadDependency(
        "Widget inventory",
        { widgets: [], messageWireValues: [] },
        () => loadWorkspaceInventory(workspaceRoot),
    );
    const registryResult = loadDependency("Project registry", new Map(), () =>
        loadProjectRegistry(workspaceRoot),
    );
    const hostResult = loadDependency("Host runtime profile", undefined, () =>
        loadHostProfile(workspaceRoot),
    );
    errors.push(
        ...(inventoryResult.value?.errors ?? []),
        ...inventoryResult.errors,
        ...registryResult.errors,
        ...hostResult.errors,
    );
    const { value: inventory } = inventoryResult;
    const { value: registry } = registryResult;
    const { value: hostProfile } = hostResult;

    const releases = [];
    for (const item of releaseDescriptors(workspaceRoot)) {
        const label = `configuration/releases/${item.directoryProjectId}/${item.fileName}`;
        if (item.error) {
            errors.push(item.error);
            continue;
        }
        if (!isRecord(item.descriptor)) {
            errors.push(`${label}: release descriptor must be a JSON object.`);
            continue;
        }
        if (item.directoryProjectId !== item.descriptor["projectId"]) {
            errors.push(
                `${label}: folder name must match projectId "${item.descriptor["projectId"]}".`,
            );
        }
        const descriptorErrors = validateReleaseDescriptor(item.descriptor, {
            fileName: item.fileName,
            registry,
            inventory,
            hostProfile,
            workspaceRoot,
        });
        errors.push(...descriptorErrors.map((error) => `${label}: ${error}`));
        if (descriptorErrors.length === 0) {
            releases.push(item.descriptor);
        }
    }

    const pointersByEnvironment = {};
    for (const item of pointerFixtures(workspaceRoot)) {
        const label = `configuration/environments/${item.environment}/pointers.json`;
        if (item.error) {
            errors.push(item.error);
            continue;
        }
        const fixtureErrors = validatePointerFixture(item.fixture, {
            fileName: "pointers.json",
            environment: item.environment,
            registry,
            releases,
            inventory,
            hostProfile,
            workspaceRoot,
        });
        errors.push(...fixtureErrors.map((error) => `${label}: ${error}`));
        if (fixtureErrors.length === 0) {
            pointersByEnvironment[item.environment] = (
                item.fixture["pointers"] ?? []
            ).map((pointer) => ({
                ...pointer,
                environment: item.environment,
            }));
        }
    }

    return {
        workspaceRoot,
        releases,
        pointersByEnvironment,
        registry,
        inventory,
        hostProfile,
        errors,
    };
}

export function loadReleaseConfigurationOrThrow(
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
) {
    const configuration = loadReleaseConfiguration(workspaceRoot);
    if (configuration.errors.length > 0) {
        throw new Error(
            `Release configuration is invalid:\n- ${configuration.errors.join("\n- ")}`,
        );
    }
    return configuration;
}

export function toSeedPointerEnvironments(pointersByEnvironment) {
    const environments = {};
    for (const [environment, pointers] of Object.entries(
        pointersByEnvironment,
    )) {
        environments[environment] = {
            environment,
            pointers: pointers.map((pointer) => ({
                ...pointer,
                previousReleaseId: isNonEmptyString(pointer.previousReleaseId)
                    ? pointer.previousReleaseId
                    : null,
            })),
        };
    }
    return environments;
}
