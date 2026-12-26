import { isWidgetMetadata } from "@shared-state/shared-state";
import type {
    DeployedCatalogueEntry,
    DeployedCatalogueSnapshot,
} from "./widget-catalog.model";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

function parseEntry(value: unknown): DeployedCatalogueEntry | undefined {
    if (!isRecord(value)) {
        return undefined;
    }
    const widgetType = value["widgetType"];
    const container = value["container"];
    const projectId = value["projectId"];
    const releaseId = value["releaseId"];
    const version = value["version"];
    const remoteEntry = value["remoteEntry"];
    const digest = value["digest"];
    const metadata = value["metadata"];
    const disabled = value["disabled"];
    const disabledReason = value["disabledReason"];
    const domainId = value["domainId"];
    const widgetGroupId = value["widgetGroupId"];
    const widgetGroupName = value["widgetGroupName"];
    if (
        !isNonEmptyString(widgetType) ||
        !isNonEmptyString(container) ||
        !isNonEmptyString(projectId) ||
        !isNonEmptyString(releaseId) ||
        !isNonEmptyString(version) ||
        !isNonEmptyString(remoteEntry) ||
        !isNonEmptyString(digest) ||
        !isWidgetMetadata(metadata) ||
        metadata.type !== widgetType ||
        typeof disabled !== "boolean" ||
        (disabledReason !== undefined && typeof disabledReason !== "string") ||
        (domainId !== undefined && !isNonEmptyString(domainId)) ||
        (widgetGroupId !== undefined && !isNonEmptyString(widgetGroupId)) ||
        (widgetGroupName !== undefined && !isNonEmptyString(widgetGroupName))
    ) {
        return undefined;
    }
    return {
        widgetType,
        container,
        projectId,
        releaseId,
        version,
        remoteEntry,
        digest,
        metadata,
        disabled,
        ...(disabledReason ? { disabledReason } : {}),
        ...(domainId ? { domainId } : {}),
        ...(widgetGroupId ? { widgetGroupId } : {}),
        ...(widgetGroupName ? { widgetGroupName } : {}),
    };
}

export function parseDeployedCatalogueSnapshot(
    value: unknown,
): DeployedCatalogueSnapshot {
    if (!isRecord(value)) {
        throw new Error("The deployed widget catalogue response was invalid.");
    }
    const environment = value["environment"];
    const catalogueRevision = value["catalogueRevision"];
    const generatedAt = value["generatedAt"];
    const rawEntries = value["entries"];
    if (
        !isNonEmptyString(environment) ||
        typeof catalogueRevision !== "number" ||
        !Number.isInteger(catalogueRevision) ||
        catalogueRevision < 1 ||
        (generatedAt !== undefined && typeof generatedAt !== "string") ||
        !Array.isArray(rawEntries)
    ) {
        throw new Error("The deployed widget catalogue response was invalid.");
    }
    const entries: DeployedCatalogueEntry[] = [];
    for (const rawEntry of rawEntries) {
        const entry = parseEntry(rawEntry);
        if (!entry) {
            throw new Error(
                "The deployed widget catalogue contained an invalid entry.",
            );
        }
        entries.push(entry);
    }
    return {
        environment,
        catalogueRevision,
        ...(generatedAt ? { generatedAt } : {}),
        entries,
    };
}
