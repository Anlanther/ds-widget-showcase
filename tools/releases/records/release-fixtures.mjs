import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadProjectRegistry } from "../../projects/project-registry.mjs";
import { loadWorkspaceInventory } from "../../projects/widget-inventory.mjs";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import { loadHostProfile } from "./host-profile.mjs";
import {
    validatePointerFixture,
    validateReleaseDescriptor,
} from "../release-validation.mjs";

export const DEFAULT_WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../..",
);

function releaseDirectories(workspaceRoot) {
    const root = path.join(workspaceRoot, "configuration", "releases");
    if (!fs.existsSync(root)) {
        return [];
    }
    return fs
        .readdirSync(root, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => ({
            projectId: entry.name,
            directory: path.join(root, entry.name),
        }))
        .sort((first, second) =>
            first.projectId.localeCompare(second.projectId),
        );
}

function pointerEnvironmentDirectories(workspaceRoot) {
    const root = path.join(workspaceRoot, "configuration", "environments");
    if (!fs.existsSync(root)) {
        return [];
    }
    return fs
        .readdirSync(root, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => ({
            environment: entry.name,
            filePath: path.join(root, entry.name, "pointers.json"),
        }))
        .filter((entry) => fs.existsSync(entry.filePath))
        .sort((first, second) =>
            first.environment.localeCompare(second.environment),
        );
}

export function readReleaseDescriptors(workspaceRoot = DEFAULT_WORKSPACE_ROOT) {
    const descriptors = [];
    for (const { projectId, directory } of releaseDirectories(workspaceRoot)) {
        const files = fs
            .readdirSync(directory)
            .filter((name) => name.endsWith(".json"))
            .sort();
        for (const fileName of files) {
            const filePath = path.join(directory, fileName);
            let descriptor;
            try {
                descriptor = JSON.parse(fs.readFileSync(filePath, "utf8"));
            } catch (error) {
                descriptors.push({
                    error: `configuration/releases/${projectId}/${fileName} is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
                    directoryProjectId: projectId,
                    fileName,
                    filePath,
                });
                continue;
            }
            descriptors.push({
                descriptor,
                directoryProjectId: projectId,
                fileName,
                filePath,
            });
        }
    }
    return descriptors;
}

export function readPointerFixtures(workspaceRoot = DEFAULT_WORKSPACE_ROOT) {
    return pointerEnvironmentDirectories(workspaceRoot).map(
        ({ environment, filePath }) => {
            let fixture;
            let error;
            try {
                fixture = JSON.parse(fs.readFileSync(filePath, "utf8"));
            } catch (parseError) {
                error = `configuration/environments/${environment}/pointers.json is not valid JSON: ${parseError instanceof Error ? parseError.message : String(parseError)}`;
            }
            return { environment, filePath, fixture, error };
        },
    );
}

export function loadReleaseConfiguration(
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
) {
    const errors = [];
    let inventory;
    let registry;
    let hostProfile;
    try {
        inventory = loadWorkspaceInventory(workspaceRoot);
        errors.push(...inventory.errors);
    } catch (error) {
        errors.push(
            `Widget inventory is invalid: ${error instanceof Error ? error.message : String(error)}`,
        );
        inventory = { widgets: [], messageWireValues: [] };
    }
    try {
        registry = loadProjectRegistry(workspaceRoot);
    } catch (error) {
        errors.push(
            `Project registry is invalid: ${error instanceof Error ? error.message : String(error)}`,
        );
        registry = new Map();
    }
    try {
        hostProfile = loadHostProfile(workspaceRoot);
    } catch (error) {
        errors.push(
            `Host runtime profile is invalid: ${error instanceof Error ? error.message : String(error)}`,
        );
        hostProfile = undefined;
    }

    const releases = [];
    for (const item of readReleaseDescriptors(workspaceRoot)) {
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
        for (const error of descriptorErrors) {
            errors.push(`${label}: ${error}`);
        }
        if (descriptorErrors.length === 0) {
            releases.push(item.descriptor);
        }
    }

    const pointersByEnvironment = {};
    for (const item of readPointerFixtures(workspaceRoot)) {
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
        for (const error of fixtureErrors) {
            errors.push(`${label}: ${error}`);
        }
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
