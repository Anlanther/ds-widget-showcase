import fs from "node:fs";
import path from "node:path";
import { DateService } from "../date-service.mjs";
import { isNonEmptyString, isRecord } from "./validation-primitives.mjs";

const METRIC_KEYS = [
    "crossDomainReuse",
    "timeToComposeWorkspace",
    "releaseLeadTime",
    "catalogueStartupRequests",
    "rollbackTime",
];

function isPositiveInteger(value) {
    return Number.isInteger(value) && value > 0;
}

function isNonNegativeInteger(value) {
    return Number.isInteger(value) && value >= 0;
}

function fileExists(workspaceRoot, relativePath) {
    return (
        isNonEmptyString(relativePath) &&
        fs.existsSync(path.join(workspaceRoot, relativePath))
    );
}

function releaseFileExists(workspaceRoot, projectId, releaseId) {
    return (
        isNonEmptyString(projectId) &&
        isNonEmptyString(releaseId) &&
        fileExists(
            workspaceRoot,
            `configuration/releases/${projectId}/${releaseId}.json`,
        )
    );
}

export function loadCompositionFixtures(workspaceRoot) {
    const appsRoot = path.join(workspaceRoot, "configuration", "apps");
    if (!fs.existsSync(appsRoot)) {
        return { definitions: [], errors: [] };
    }
    const definitions = [];
    const errors = [];
    const folders = fs
        .readdirSync(appsRoot, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .sort((first, second) => first.name.localeCompare(second.name));
    for (const folder of folders) {
        const filePath = path.join(appsRoot, folder.name, "composition.json");
        if (!fs.existsSync(filePath)) {
            continue;
        }
        try {
            const definition = JSON.parse(fs.readFileSync(filePath, "utf8"));
            if (isRecord(definition)) {
                definitions.push(definition);
            }
        } catch (error) {
            errors.push(
                `configuration/apps/${folder.name}/composition.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
            );
        }
    }
    return { definitions, errors };
}

export function summarizeCrossDomainReuse({
    definitions,
    inventory,
    registry,
}) {
    const widgetProjects = new Map();
    for (const widget of inventory?.widgets ?? []) {
        const widgetType = widget?.metadata?.type;
        if (isNonEmptyString(widgetType)) {
            widgetProjects.set(widgetType, widget.projectId ?? null);
        }
    }
    const widgetWorkflowUsage = new Map();
    let crossDomainWorkflows = 0;
    let crossDomainPlacements = 0;
    const workflowsTotal = definitions.length;
    for (const definition of definitions) {
        const workflowId = isNonEmptyString(definition.workflowId)
            ? definition.workflowId
            : "";
        const ownerProjectId = definition.ownerProjectId;
        const projectsInWorkflow = new Set();
        for (const workspace of definition.workspaces ?? []) {
            for (const placement of workspace?.placements ?? []) {
                const widgetType = placement?.widgetType;
                if (!isNonEmptyString(widgetType)) {
                    continue;
                }
                const widgetProjectId = widgetProjects.get(widgetType);
                if (widgetProjectId) {
                    projectsInWorkflow.add(widgetProjectId);
                    if (
                        isNonEmptyString(ownerProjectId) &&
                        widgetProjectId !== ownerProjectId
                    ) {
                        crossDomainPlacements += 1;
                    }
                }
                if (!widgetWorkflowUsage.has(widgetType)) {
                    widgetWorkflowUsage.set(widgetType, new Set());
                }
                if (workflowId) {
                    widgetWorkflowUsage.get(widgetType).add(workflowId);
                }
            }
        }
        if (projectsInWorkflow.size > 1) {
            crossDomainWorkflows += 1;
        }
    }
    const widgetTypesReusedAcrossWorkflows = Array.from(
        widgetWorkflowUsage.values(),
    ).filter((workflowIds) => workflowIds.size > 1).length;
    let sharedPackagesWithMultipleConsumers = 0;
    for (const record of registry?.values?.() ?? []) {
        for (const sharedPackage of record.sharedPackages ?? []) {
            if ((sharedPackage.supportedConsumers ?? []).length > 1) {
                sharedPackagesWithMultipleConsumers += 1;
            }
        }
    }
    return {
        workflowsTotal,
        crossDomainWorkflows,
        crossDomainPlacements,
        widgetTypesReusedAcrossWorkflows,
        sharedPackagesWithMultipleConsumers,
    };
}

function validateTimedMetric(
    metric,
    label,
    { workspaceRoot, registry, definitionIds, projectIdField = true },
) {
    const errors = [];
    if (!isRecord(metric)) {
        return [`metrics.${label} must be an object.`];
    }
    if (
        !isPositiveInteger(metric["valueMs"]) ||
        !isPositiveInteger(metric["budgetMs"]) ||
        metric["valueMs"] > metric["budgetMs"]
    ) {
        errors.push(
            `metrics.${label} must declare positive integer valueMs and budgetMs with valueMs <= budgetMs.`,
        );
    }
    if (!fileExists(workspaceRoot, metric["source"])) {
        errors.push(
            `metrics.${label}.source must reference an existing evidence file.`,
        );
    }
    if (!isNonEmptyString(metric["command"])) {
        errors.push(`metrics.${label}.command must be a non-empty string.`);
    }
    if (projectIdField) {
        const projectId = metric["projectId"];
        if (!isNonEmptyString(projectId) || !registry?.has(projectId)) {
            errors.push(
                `metrics.${label}.projectId must reference a registered project.`,
            );
        }
    }
    if (label === "timeToComposeWorkspace") {
        const workflowId = metric["workflowId"];
        if (!isNonEmptyString(workflowId) || !definitionIds.has(workflowId)) {
            errors.push(
                "metrics.timeToComposeWorkspace.workflowId must reference an existing composition fixture.",
            );
        }
    }
    if (label === "releaseLeadTime") {
        const projectId = metric["projectId"];
        const releaseId = metric["releaseId"];
        if (!isNonEmptyString(releaseId)) {
            errors.push(
                "metrics.releaseLeadTime.releaseId must be a non-empty string.",
            );
        } else if (
            isNonEmptyString(projectId) &&
            !releaseFileExists(workspaceRoot, projectId, releaseId)
        ) {
            errors.push(
                "metrics.releaseLeadTime.releaseId must reference an existing release descriptor for the project.",
            );
        }
    }
    if (label === "rollbackTime") {
        const projectId = metric["projectId"];
        for (const field of ["failedReleaseId", "restoredReleaseId"]) {
            const releaseId = metric[field];
            if (
                !isNonEmptyString(projectId) ||
                !isNonEmptyString(releaseId) ||
                !releaseFileExists(workspaceRoot, projectId, releaseId)
            ) {
                errors.push(
                    `metrics.rollbackTime.${field} must reference an existing release descriptor for the project.`,
                );
            }
        }
    }
    return errors;
}

export function validatePilotMeasurementsRecord(
    record,
    { workspaceRoot, registry, inventory, definitions } = {},
) {
    const errors = [];
    if (!isRecord(record)) {
        return ["Pilot measurements record must be a JSON object."];
    }
    if (record["schemaVersion"] !== 1) {
        errors.push("schemaVersion must be 1.");
    }
    if (!isNonEmptyString(record["environment"])) {
        errors.push("environment must be a non-empty string.");
    }
    const recordedAt = record["recordedAt"];
    if (!isNonEmptyString(recordedAt) || !DateService.isValid(recordedAt)) {
        errors.push("recordedAt must be a valid date string.");
    }
    const commands = record["commands"];
    if (
        !Array.isArray(commands) ||
        commands.length === 0 ||
        !commands.every(isNonEmptyString)
    ) {
        errors.push("commands must be a non-empty array of command strings.");
    }
    const metrics = record["metrics"];
    if (!isRecord(metrics)) {
        return [...errors, "metrics must be an object."];
    }
    for (const key of Object.keys(metrics)) {
        if (!METRIC_KEYS.includes(key)) {
            errors.push(`metrics.${key} is not a recognized pilot metric.`);
        }
    }
    for (const key of METRIC_KEYS) {
        if (!(key in metrics)) {
            errors.push(`metrics.${key} is missing.`);
        }
    }
    const compositionDefinitions =
        definitions ??
        loadCompositionFixtures(workspaceRoot ?? ".").definitions;
    const definitionIds = new Set(
        compositionDefinitions
            .map((definition) => definition?.workflowId)
            .filter(isNonEmptyString),
    );
    const crossDomainReuse = metrics["crossDomainReuse"];
    if (isRecord(crossDomainReuse)) {
        const fields = [
            "workflowsTotal",
            "crossDomainWorkflows",
            "crossDomainPlacements",
            "widgetTypesReusedAcrossWorkflows",
            "sharedPackagesWithMultipleConsumers",
        ];
        for (const field of fields) {
            if (!isNonNegativeInteger(crossDomainReuse[field])) {
                errors.push(
                    `metrics.crossDomainReuse.${field} must be a non-negative integer.`,
                );
            }
        }
        if (inventory && registry) {
            const computed = summarizeCrossDomainReuse({
                definitions: compositionDefinitions,
                inventory,
                registry,
            });
            for (const field of fields) {
                if (
                    isNonNegativeInteger(crossDomainReuse[field]) &&
                    crossDomainReuse[field] !== computed[field]
                ) {
                    errors.push(
                        `metrics.crossDomainReuse.${field} is stale: recorded ${crossDomainReuse[field]}, computed ${computed[field]}.`,
                    );
                }
            }
        }
    } else if (crossDomainReuse !== undefined) {
        errors.push("metrics.crossDomainReuse must be an object.");
    }
    const timedMetrics = [
        { key: "timeToComposeWorkspace", projectIdField: false },
        { key: "releaseLeadTime", projectIdField: true },
        { key: "rollbackTime", projectIdField: true },
    ];
    for (const { key, projectIdField } of timedMetrics) {
        if (key in metrics) {
            errors.push(
                ...validateTimedMetric(metrics[key], key, {
                    workspaceRoot: workspaceRoot ?? ".",
                    registry,
                    definitionIds,
                    projectIdField,
                }),
            );
        }
    }
    const startup = metrics["catalogueStartupRequests"];
    if (startup !== undefined) {
        if (!isRecord(startup)) {
            errors.push("metrics.catalogueStartupRequests must be an object.");
        } else {
            if (
                !isPositiveInteger(startup["catalogueRequests"]) ||
                !isPositiveInteger(startup["budgetCatalogueRequests"]) ||
                startup["catalogueRequests"] >
                    startup["budgetCatalogueRequests"]
            ) {
                errors.push(
                    "metrics.catalogueStartupRequests must declare positive integer catalogueRequests and budgetCatalogueRequests with catalogueRequests <= budgetCatalogueRequests.",
                );
            }
            if (
                !isNonNegativeInteger(startup["usedRemoteEntryRequests"]) ||
                !isNonNegativeInteger(startup["unusedRemoteEntryRequests"]) ||
                !isNonNegativeInteger(
                    startup["budgetUnusedRemoteEntryRequests"],
                ) ||
                startup["unusedRemoteEntryRequests"] >
                    startup["budgetUnusedRemoteEntryRequests"]
            ) {
                errors.push(
                    "metrics.catalogueStartupRequests must declare non-negative remote entry counts within budgetUnusedRemoteEntryRequests.",
                );
            }
            if (!fileExists(workspaceRoot ?? ".", startup["source"])) {
                errors.push(
                    "metrics.catalogueStartupRequests.source must reference an existing evidence file.",
                );
            }
            if (!isNonEmptyString(startup["command"])) {
                errors.push(
                    "metrics.catalogueStartupRequests.command must be a non-empty string.",
                );
            }
        }
    }
    return errors;
}

export function readPilotMeasurements(
    workspaceRoot,
    { registry, inventory, definitions } = {},
) {
    const filePath = path.join(
        workspaceRoot,
        "configuration",
        "measurements",
        "pilot.json",
    );
    if (!fs.existsSync(filePath)) {
        return {
            measurements: undefined,
            errors: ["configuration/measurements/pilot.json is missing."],
        };
    }
    let measurements;
    try {
        measurements = JSON.parse(fs.readFileSync(filePath, "utf8"));
    } catch (error) {
        return {
            measurements: undefined,
            errors: [
                `configuration/measurements/pilot.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
            ],
        };
    }
    const fixtureResult =
        definitions !== undefined
            ? { definitions, errors: [] }
            : loadCompositionFixtures(workspaceRoot);
    const recordErrors = validatePilotMeasurementsRecord(measurements, {
        workspaceRoot,
        registry,
        inventory,
        definitions: fixtureResult.definitions,
    });
    return {
        measurements,
        errors: [
            ...fixtureResult.errors,
            ...recordErrors.map(
                (error) => `configuration/measurements/pilot.json: ${error}`,
            ),
        ],
    };
}
