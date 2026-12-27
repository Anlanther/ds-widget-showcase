import fs from "node:fs";
import path from "node:path";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import { validateTeamList } from "../ownership/team-validation.mjs";

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function validateSharedPackages(value, workspaceRoot) {
    if (value === undefined) {
        return [];
    }
    if (!Array.isArray(value)) {
        return ["sharedPackages must be an array when present."];
    }
    const errors = [];
    value.forEach((entry, index) => {
        const label = `sharedPackages[${index}]`;
        if (!isRecord(entry)) {
            errors.push(`${label} must be an object.`);
            return;
        }
        if (!isNonEmptyString(entry["package"])) {
            errors.push(`${label}.package must be a package name.`);
        }
        const packagePath = entry["path"];
        if (!isNonEmptyString(packagePath)) {
            errors.push(`${label}.path must be a workspace path.`);
        } else if (
            !fs.existsSync(
                path.join(workspaceRoot, packagePath, "project.json"),
            )
        ) {
            errors.push(
                `${label}.path "${packagePath}" must contain a project.json file.`,
            );
        } else {
            const manifestPath = path.join(
                workspaceRoot,
                packagePath,
                "package.json",
            );
            if (fs.existsSync(manifestPath)) {
                try {
                    const manifest = JSON.parse(
                        fs.readFileSync(manifestPath, "utf8"),
                    );
                    if (
                        isNonEmptyString(entry["package"]) &&
                        manifest.name !== entry["package"]
                    ) {
                        errors.push(
                            `${label}.package "${entry["package"]}" must match package.json name "${manifest.name}".`,
                        );
                    }
                } catch (error) {
                    errors.push(
                        `${label}.path package.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
                    );
                }
            }
        }
        errors.push(
            ...validateTeamList(entry["maintainers"], `${label}.maintainers`),
        );
        errors.push(
            ...validateTeamList(entry["reviewers"], `${label}.reviewers`),
        );
        const supportedConsumers = entry["supportedConsumers"];
        if (
            !Array.isArray(supportedConsumers) ||
            supportedConsumers.length === 0 ||
            !supportedConsumers.every(
                (consumer) =>
                    typeof consumer === "string" && KEBAB_CASE.test(consumer),
            )
        ) {
            errors.push(
                `${label}.supportedConsumers must be a non-empty array of registered project IDs.`,
            );
        } else if (
            new Set(supportedConsumers).size !== supportedConsumers.length
        ) {
            errors.push(
                `${label}.supportedConsumers must not contain duplicates.`,
            );
        }
        if (!isNonEmptyString(entry["compatibilityWindow"])) {
            errors.push(
                `${label}.compatibilityWindow must describe the supported compatibility window.`,
            );
        }
        const consumerValidation = entry["consumerValidation"];
        if (
            !Array.isArray(consumerValidation) ||
            consumerValidation.length === 0 ||
            !consumerValidation.every(isNonEmptyString)
        ) {
            errors.push(
                `${label}.consumerValidation must be a non-empty array of consumer build or test commands.`,
            );
        }
        const consumerSuites = entry["consumerSuites"];
        if (
            !Array.isArray(consumerSuites) ||
            !consumerSuites.every(isNonEmptyString)
        ) {
            errors.push(
                `${label}.consumerSuites must be an array of spec paths.`,
            );
        } else {
            for (const spec of consumerSuites) {
                if (!fs.existsSync(path.join(workspaceRoot, spec))) {
                    errors.push(
                        `${label}.consumerSuites entry "${spec}" does not exist.`,
                    );
                }
            }
        }
    });
    return errors;
}

export function validateSharedPackageRegistry(registry) {
    const errors = [];
    const seenPackages = new Map();
    const seenPaths = new Map();
    const suiteOwners = new Map();
    for (const record of registry.values()) {
        for (const suite of record.e2eSuites ?? []) {
            for (const spec of suite.specs ?? []) {
                const owners = suiteOwners.get(spec) ?? new Set();
                owners.add(record.projectId);
                suiteOwners.set(spec, owners);
            }
        }
    }
    for (const record of registry.values()) {
        for (const sharedPackage of record.sharedPackages ?? []) {
            if (seenPackages.has(sharedPackage.package)) {
                errors.push(
                    `configuration/projects/${record.projectId}.json: shared package "${sharedPackage.package}" is also declared by ${seenPackages.get(sharedPackage.package)}.`,
                );
            } else {
                seenPackages.set(sharedPackage.package, record.projectId);
            }
            if (seenPaths.has(sharedPackage.path)) {
                errors.push(
                    `configuration/projects/${record.projectId}.json: shared package path "${sharedPackage.path}" is also declared by ${seenPaths.get(sharedPackage.path)}.`,
                );
            } else {
                seenPaths.set(sharedPackage.path, record.projectId);
            }
            for (const consumer of sharedPackage.supportedConsumers) {
                if (!registry.has(consumer)) {
                    errors.push(
                        `configuration/projects/${record.projectId}.json: shared package "${sharedPackage.package}" lists unregistered supported consumer "${consumer}".`,
                    );
                }
            }
            for (const spec of sharedPackage.consumerSuites ?? []) {
                if (typeof spec !== "string") {
                    continue;
                }
                const owners = suiteOwners.get(spec) ?? new Set();
                const covered = [...owners].some((owner) =>
                    sharedPackage.supportedConsumers.includes(owner),
                );
                if (!covered) {
                    errors.push(
                        `configuration/projects/${record.projectId}.json: shared package "${sharedPackage.package}" consumer suite "${spec}" is not owned by a supported consumer.`,
                    );
                }
            }
        }
    }
    return errors;
}
