import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DOMAIN_ID_SET } from "./domains.mjs";

export const DEFAULT_WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);
export const TEAM_HANDLE_PREFIX = "@showcase/";

const TEAM_ID_PATTERN = /^team-[a-z0-9]+(-[a-z0-9]+)*$/;
const ENVIRONMENT_PATTERN = /^[a-z][a-z0-9-]*$/;
const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

function isTeamId(value) {
    return typeof value === "string" && TEAM_ID_PATTERN.test(value);
}

function validateTeamList(value, label) {
    if (!Array.isArray(value) || value.length === 0 || !value.every(isTeamId)) {
        return [
            `${label} must be a non-empty array of team IDs such as team-core.`,
        ];
    }
    return [];
}

export function validateProjectRecord(record, fileName, workspaceRoot) {
    const errors = [];
    if (!isRecord(record)) {
        return ["Project record must be a JSON object."];
    }
    if (record["schemaVersion"] !== 1) {
        errors.push("schemaVersion must be 1.");
    }
    const projectId = record["projectId"];
    if (!isNonEmptyString(projectId) || !KEBAB_CASE.test(projectId)) {
        errors.push("projectId must be a kebab-case string.");
    } else if (fileName !== `${projectId}.json`) {
        errors.push(`fileName must be ${projectId}.json.`);
    }
    if (
        !isNonEmptyString(record["domainId"]) ||
        !DOMAIN_ID_SET.has(record["domainId"])
    ) {
        errors.push("domainId must be a known domain identifier.");
    }
    if (
        record["description"] !== undefined &&
        typeof record["description"] !== "string"
    ) {
        errors.push("description must be a string.");
    }
    errors.push(...validateTeamList(record["maintainers"], "maintainers"));
    errors.push(...validateTeamList(record["reviewers"], "reviewers"));
    const supportedEnvironments = record["supportedEnvironments"];
    let environmentList = [];
    if (
        !Array.isArray(supportedEnvironments) ||
        supportedEnvironments.length === 0 ||
        !supportedEnvironments.every(
            (environment) =>
                typeof environment === "string" &&
                ENVIRONMENT_PATTERN.test(environment),
        )
    ) {
        errors.push(
            "supportedEnvironments must be a non-empty array of environment names.",
        );
    } else if (
        new Set(supportedEnvironments).size !== supportedEnvironments.length
    ) {
        errors.push("supportedEnvironments must not contain duplicates.");
    } else {
        environmentList = supportedEnvironments;
    }
    const releaseApprovers = record["releaseApprovers"];
    if (!isRecord(releaseApprovers)) {
        errors.push(
            "releaseApprovers must map every supported environment to approver team IDs.",
        );
    } else {
        for (const environment of environmentList) {
            errors.push(
                ...validateTeamList(
                    releaseApprovers[environment],
                    `releaseApprovers.${environment}`,
                ),
            );
        }
        for (const environment of Object.keys(releaseApprovers)) {
            if (!environmentList.includes(environment)) {
                errors.push(
                    `releaseApprovers.${environment} is not listed in supportedEnvironments.`,
                );
            }
        }
    }
    const integrationSuites = record["integrationSuites"];
    if (
        !Array.isArray(integrationSuites) ||
        !integrationSuites.every(isNonEmptyString)
    ) {
        errors.push("integrationSuites must be an array of suite paths.");
    } else {
        for (const suite of integrationSuites) {
            if (!fs.existsSync(path.join(workspaceRoot, suite))) {
                errors.push(
                    `integrationSuites entry "${suite}" does not exist.`,
                );
            }
        }
    }
    const supportRunbook = record["supportRunbook"];
    if (!isNonEmptyString(supportRunbook)) {
        errors.push("supportRunbook must be a non-empty path.");
    } else if (!fs.existsSync(path.join(workspaceRoot, supportRunbook))) {
        errors.push(`supportRunbook "${supportRunbook}" does not exist.`);
    }
    errors.push(
        ...validateSharedPackages(record["sharedPackages"], workspaceRoot),
    );
    return errors;
}

function validateSharedPackages(value, workspaceRoot) {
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
    });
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
    const seenPackages = new Map();
    const seenPaths = new Map();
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
        }
    }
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

function primaryMaintainer(record) {
    return record.maintainers[0];
}

function ownerHandle(record) {
    return `${TEAM_HANDLE_PREFIX}${primaryMaintainer(record)}`;
}

export function buildCodeownersContent({ registry, projects }) {
    const lines = [
        "# Generated by tools/projects/check-projects.mjs from configuration/projects/*.json.",
        "# Do not edit by hand; update the project registry and regenerate.",
        "* @showcase/team-core",
        "/configuration/apps/ @showcase/team-core",
    ];
    const projectRecords = Array.from(registry.values()).sort((first, second) =>
        first.projectId.localeCompare(second.projectId),
    );
    for (const record of projectRecords) {
        lines.push(
            `/configuration/projects/${record.projectId}.json ${ownerHandle(record)}`,
        );
    }
    const ownedProjects = projects
        .filter(
            (project) => project.projectId && registry.has(project.projectId),
        )
        .sort((first, second) =>
            first.directory.localeCompare(second.directory),
        );
    for (const project of ownedProjects) {
        const record = registry.get(project.projectId);
        lines.push(`/${project.directory}/ ${ownerHandle(record)}`);
    }
    const sharedPackages = projectRecords
        .flatMap((record) =>
            (record.sharedPackages ?? []).map((sharedPackage) => ({
                ...sharedPackage,
                owner: `${TEAM_HANDLE_PREFIX}${sharedPackage.maintainers[0]}`,
            })),
        )
        .sort((first, second) => first.path.localeCompare(second.path));
    for (const sharedPackage of sharedPackages) {
        lines.push(`/${sharedPackage.path}/ ${sharedPackage.owner}`);
    }
    return `${lines.join("\n")}\n`;
}

export function validateCodeowners({
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
    registry,
    projects,
}) {
    const codeownersPath = path.join(workspaceRoot, ".github", "CODEOWNERS");
    const expected = buildCodeownersContent({ registry, projects });
    if (!fs.existsSync(codeownersPath)) {
        return [
            ".github/CODEOWNERS is missing. Run node tools/projects/check-projects.mjs --write-codeowners.",
        ];
    }
    const actual = fs.readFileSync(codeownersPath, "utf8");
    if (actual !== expected) {
        return [
            ".github/CODEOWNERS does not match the project registry. Run node tools/projects/check-projects.mjs --write-codeowners.",
        ];
    }
    return [];
}
