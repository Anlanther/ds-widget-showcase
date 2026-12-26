import type {
    WidgetCapabilitySummary,
    WidgetCompositionReference,
    WidgetCompositionSummary,
    WidgetLifecycleDisposition,
    WidgetLifecycleDispositionKind,
    WidgetLifecycleEntry,
    WidgetLifecycleGroup,
    WidgetLifecycleReport,
    WidgetLifecycleState,
    WidgetLifecycleStatus,
    WidgetLifecycleSummary,
    WidgetOwnershipSummary,
    WidgetReleaseSummary,
    WidgetSavedUsage,
    WidgetUsageSummary,
} from "../models/widget-lifecycle.model";

type UnknownRecord = Record<string, unknown>;

const STATUSES = new Set<WidgetLifecycleStatus>([
    "experimental",
    "active",
    "deprecated",
    "retired",
]);
const DISPOSITIONS = new Set<WidgetLifecycleDispositionKind>([
    "replace",
    "merge",
    "remove",
]);

function isRecord(value: unknown): value is UnknownRecord {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is readonly string[] {
    return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isNonNegativeInteger(value: unknown): value is number {
    return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isNullableString(value: unknown): value is string | null {
    return value === null || typeof value === "string";
}

function parseStringList(value: unknown): readonly string[] {
    if (!isStringArray(value)) {
        throw new Error("Expected an array of strings.");
    }
    return value;
}

function parseStatus(value: unknown): WidgetLifecycleStatus {
    if (typeof value === "string" && STATUSES.has(value as WidgetLifecycleStatus)) {
        return value as WidgetLifecycleStatus;
    }
    throw new Error("Invalid widget lifecycle status.");
}

function parseDisposition(value: unknown): WidgetLifecycleDisposition | null {
    if (value === null) {
        return null;
    }
    if (!isRecord(value)) {
        throw new Error("Invalid widget lifecycle disposition.");
    }
    const kind = value["kind"];
    if (
        typeof kind !== "string" ||
        !DISPOSITIONS.has(kind as WidgetLifecycleDispositionKind)
    ) {
        throw new Error("Invalid widget lifecycle disposition kind.");
    }
    const targetWidgetType = value["targetWidgetType"];
    const targetDate = value["targetDate"];
    return {
        kind: kind as WidgetLifecycleDispositionKind,
        ...(isNonEmptyString(targetWidgetType) ? { targetWidgetType } : {}),
        ...(isNonEmptyString(targetDate) ? { targetDate } : {}),
    };
}

function parseLifecycle(value: unknown): WidgetLifecycleState {
    if (!isRecord(value)) {
        throw new Error("Invalid widget lifecycle state.");
    }
    const since = value["since"];
    const reviewBy = value["reviewBy"];
    const notes = value["notes"];
    if (
        !isNullableString(since) ||
        !isNullableString(reviewBy) ||
        !isNullableString(notes)
    ) {
        throw new Error("Invalid widget lifecycle dates.");
    }
    return {
        status: parseStatus(value["status"]),
        since,
        reviewBy,
        disposition: parseDisposition(value["disposition"]),
        notes,
    };
}

function parseOwnership(value: unknown): WidgetOwnershipSummary {
    if (!isRecord(value)) {
        throw new Error("Invalid widget ownership.");
    }
    const supportRunbook = value["supportRunbook"];
    if (!isNullableString(supportRunbook)) {
        throw new Error("Invalid widget support runbook.");
    }
    return {
        maintainers: parseStringList(value["maintainers"]),
        reviewers: parseStringList(value["reviewers"]),
        supportedEnvironments: parseStringList(value["supportedEnvironments"]),
        supportRunbook,
    };
}

function parseRelease(value: unknown): WidgetReleaseSummary | null {
    if (value === null) {
        return null;
    }
    if (!isRecord(value)) {
        throw new Error("Invalid widget release.");
    }
    const releaseId = value["releaseId"];
    const version = value["version"];
    const available = value["available"];
    const disabled = value["disabled"];
    const disabledReason = value["disabledReason"];
    if (
        !isNonEmptyString(releaseId) ||
        !isNonEmptyString(version) ||
        typeof available !== "boolean" ||
        typeof disabled !== "boolean" ||
        !isNullableString(disabledReason)
    ) {
        throw new Error("Invalid widget release fields.");
    }
    return { releaseId, version, available, disabled, disabledReason };
}

function parseWorkflowReference(value: unknown): WidgetCompositionReference {
    if (!isRecord(value)) {
        throw new Error("Invalid composition reference.");
    }
    const workflowId = value["workflowId"];
    const placements = value["placements"];
    if (!isNonEmptyString(workflowId) || !isNonNegativeInteger(placements)) {
        throw new Error("Invalid composition reference fields.");
    }
    return {
        workflowId,
        placements,
        publishedEnvironments: parseStringList(value["publishedEnvironments"]),
    };
}

function parseCompositions(value: unknown): WidgetCompositionSummary {
    if (!isRecord(value) || !Array.isArray(value["workflows"])) {
        throw new Error("Invalid widget composition summary.");
    }
    const placementCount = value["placementCount"];
    if (!isNonNegativeInteger(placementCount)) {
        throw new Error("Invalid composition placement count.");
    }
    return {
        placementCount,
        workflows: value["workflows"].map(parseWorkflowReference),
    };
}

function parseSaved(value: unknown): WidgetSavedUsage {
    if (!isRecord(value)) {
        throw new Error("Invalid saved widget usage.");
    }
    const placements = value["placements"];
    const users = value["users"];
    if (!isNonNegativeInteger(placements) || !isNonNegativeInteger(users)) {
        throw new Error("Invalid saved widget usage counts.");
    }
    return { placements, users };
}

function parseUsage(value: unknown): WidgetUsageSummary {
    if (!isRecord(value)) {
        throw new Error("Invalid widget usage summary.");
    }
    const renders = value["renders"];
    const activeUsers = value["activeUsers"];
    const loadFailures = value["loadFailures"];
    const lastUsedAt = value["lastUsedAt"];
    if (
        !isNonNegativeInteger(renders) ||
        !isNonNegativeInteger(activeUsers) ||
        !isNonNegativeInteger(loadFailures) ||
        !isNullableString(lastUsedAt)
    ) {
        throw new Error("Invalid widget usage fields.");
    }
    return { renders, activeUsers, loadFailures, lastUsedAt };
}

function parseCapabilities(value: unknown): WidgetCapabilitySummary {
    if (!isRecord(value)) {
        throw new Error("Invalid widget capabilities.");
    }
    const stateSchemaVersion = value["stateSchemaVersion"];
    if (
        stateSchemaVersion !== null &&
        !isNonNegativeInteger(stateSchemaVersion)
    ) {
        throw new Error("Invalid widget state schema version.");
    }
    return {
        publishes: parseStringList(value["publishes"]),
        subscribes: parseStringList(value["subscribes"]),
        stateSchemaVersion,
    };
}

function parseWidget(value: unknown): WidgetLifecycleEntry {
    if (!isRecord(value)) {
        throw new Error("Invalid widget lifecycle entry.");
    }
    const widgetType = value["widgetType"];
    const name = value["name"];
    const description = value["description"];
    const category = value["category"];
    const projectId = value["projectId"];
    const domainId = value["domainId"];
    const widgetGroupId = value["widgetGroupId"];
    const directory = value["directory"];
    if (
        !isNonEmptyString(widgetType) ||
        !isNonEmptyString(name) ||
        typeof description !== "string" ||
        !isNonEmptyString(category) ||
        !isNonEmptyString(projectId) ||
        !isNonEmptyString(domainId) ||
        !isNonEmptyString(widgetGroupId) ||
        !isNonEmptyString(directory)
    ) {
        throw new Error("Invalid widget lifecycle identity.");
    }
    return {
        widgetType,
        name,
        description,
        category,
        tags: parseStringList(value["tags"]),
        capabilities: parseCapabilities(value["capabilities"]),
        projectId,
        domainId,
        widgetGroupId,
        directory,
        lifecycle: parseLifecycle(value["lifecycle"]),
        ownership: parseOwnership(value["ownership"]),
        release: parseRelease(value["release"]),
        compositions: parseCompositions(value["compositions"]),
        saved: parseSaved(value["saved"]),
        usage: parseUsage(value["usage"]),
        retirementBlockers: parseStringList(value["retirementBlockers"]),
    };
}

function parseSummary(value: unknown): WidgetLifecycleSummary {
    if (!isRecord(value)) {
        throw new Error("Invalid widget lifecycle summary.");
    }
    const fields = [
        "total",
        "active",
        "experimental",
        "deprecated",
        "retired",
        "available",
        "unreleased",
        "withUsage",
        "savedPlacements",
    ] as const;
    const result: Record<string, number> = {};
    for (const field of fields) {
        const fieldValue = value[field];
        if (!isNonNegativeInteger(fieldValue)) {
            throw new Error(`Invalid widget lifecycle summary field "${field}".`);
        }
        result[field] = fieldValue;
    }
    return result as unknown as WidgetLifecycleSummary;
}

function parseGroups(
    value: unknown,
): Readonly<Record<string, readonly WidgetLifecycleGroup[]>> {
    if (!isRecord(value)) {
        throw new Error("Invalid widget lifecycle groups.");
    }
    const result: Record<string, readonly WidgetLifecycleGroup[]> = {};
    for (const [domainId, rawGroups] of Object.entries(value)) {
        if (!Array.isArray(rawGroups)) {
            throw new Error(`Invalid groups for domain "${domainId}".`);
        }
        result[domainId] = rawGroups.map((rawGroup) => {
            if (!isRecord(rawGroup)) {
                throw new Error("Invalid widget lifecycle group.");
            }
            const id = rawGroup["id"];
            const name = rawGroup["name"];
            const description = rawGroup["description"];
            if (
                !isNonEmptyString(id) ||
                !isNonEmptyString(name) ||
                !isNonEmptyString(description)
            ) {
                throw new Error("Invalid widget lifecycle group fields.");
            }
            return { id, name, description };
        });
    }
    return result;
}

export function parseWidgetLifecycleReport(value: unknown): WidgetLifecycleReport {
    if (!isRecord(value)) {
        throw new Error("Widget lifecycle response must be an object.");
    }
    const schemaVersion = value["schemaVersion"];
    const generatedAt = value["generatedAt"];
    const environment = value["environment"];
    if (
        schemaVersion !== 1 ||
        !isNonEmptyString(generatedAt) ||
        !isNonEmptyString(environment) ||
        !Array.isArray(value["widgets"])
    ) {
        throw new Error("Widget lifecycle response is invalid.");
    }
    return {
        schemaVersion,
        generatedAt,
        environment,
        groups: parseGroups(value["groups"]),
        summary: parseSummary(value["summary"]),
        widgets: value["widgets"].map(parseWidget),
    };
}
