import type { WidgetFrameConfig } from "@shared-state/shared-state";
import type {
    CatalogueSearchEntry,
    CatalogueSearchResponse,
    CatalogueWidgetCapabilities,
    ProjectSummary,
} from "../models/composition.model";
import {
    isInteger,
    isNonEmptyString,
    isStringArray,
    parseList,
    parsePayload,
    parseRecord,
    trimAll,
} from "./response-parsing";

function parseProjectSummary(value: unknown): ProjectSummary | undefined {
    return parseRecord(value, (record) => {
        const {
            projectId,
            domainId,
            description,
            supportedEnvironments,
            workflowMaintainer,
        } = record;
        if (
            !isNonEmptyString(projectId) ||
            !isNonEmptyString(domainId) ||
            typeof description !== "string" ||
            !isStringArray(supportedEnvironments) ||
            typeof workflowMaintainer !== "boolean"
        ) {
            return undefined;
        }
        return {
            projectId: projectId.trim(),
            domainId: domainId.trim(),
            description: description.trim(),
            supportedEnvironments: trimAll(supportedEnvironments),
            workflowMaintainer,
        };
    });
}

export function parseProjectsPayload(
    value: unknown,
): readonly ProjectSummary[] {
    return parsePayload(
        value,
        (record) => parseList(record["projects"], parseProjectSummary),
        "The project registry response was invalid.",
    );
}

function parseFrameConfig(value: unknown): WidgetFrameConfig | undefined {
    return parseRecord(value, (record) => {
        if (
            Object.keys(record).some(
                (key) =>
                    key !== "hideHeader" && key !== "transparentBackground",
            )
        ) {
            return undefined;
        }
        const hideHeader = record["hideHeader"];
        const transparentBackground = record["transparentBackground"];
        if (
            (hideHeader !== undefined && typeof hideHeader !== "boolean") ||
            (transparentBackground !== undefined &&
                typeof transparentBackground !== "boolean")
        ) {
            return undefined;
        }
        return {
            ...(typeof hideHeader === "boolean" ? { hideHeader } : {}),
            ...(typeof transparentBackground === "boolean"
                ? { transparentBackground }
                : {}),
        };
    });
}

function parseMetadata(
    value: unknown,
): CatalogueWidgetCapabilities | undefined {
    return parseRecord(value, (record) => {
        const {
            type,
            name,
            description,
            category,
            tags,
            icon,
            iconTone,
            defaultCols,
            defaultRows,
            publishes,
            subscribes,
            frame,
        } = record;
        const parsedFrame =
            frame === undefined ? undefined : parseFrameConfig(frame);
        if (
            !isNonEmptyString(type) ||
            !isNonEmptyString(name) ||
            typeof description !== "string" ||
            !isNonEmptyString(category) ||
            !isStringArray(tags) ||
            !isNonEmptyString(icon) ||
            !isNonEmptyString(iconTone) ||
            !isInteger(defaultCols) ||
            !isInteger(defaultRows) ||
            !isStringArray(publishes) ||
            !isStringArray(subscribes) ||
            (frame !== undefined && parsedFrame === undefined)
        ) {
            return undefined;
        }
        return {
            type: type.trim(),
            name: name.trim(),
            description: description.trim(),
            category: category.trim(),
            tags: trimAll(tags),
            icon: icon.trim(),
            iconTone: iconTone.trim(),
            defaultCols,
            defaultRows,
            publishes: trimAll(publishes),
            subscribes: trimAll(subscribes),
            ...(parsedFrame ? { frame: parsedFrame } : {}),
        };
    });
}

function parseCatalogueEntry(value: unknown): CatalogueSearchEntry | undefined {
    return parseRecord(value, (record) => {
        const {
            widgetType,
            container,
            projectId,
            domainId,
            releaseId,
            version,
            remoteEntry,
            metadata,
            disabled,
            disabledReason,
            available,
        } = record;
        const parsedMetadata = parseMetadata(metadata);
        if (
            !isNonEmptyString(widgetType) ||
            !isNonEmptyString(container) ||
            !isNonEmptyString(projectId) ||
            (domainId !== undefined && !isNonEmptyString(domainId)) ||
            !isNonEmptyString(releaseId) ||
            !isNonEmptyString(version) ||
            !isNonEmptyString(remoteEntry) ||
            !parsedMetadata ||
            typeof disabled !== "boolean" ||
            (disabledReason !== undefined &&
                typeof disabledReason !== "string") ||
            typeof available !== "boolean"
        ) {
            return undefined;
        }
        return {
            widgetType: widgetType.trim(),
            container: container.trim(),
            projectId: projectId.trim(),
            ...(isNonEmptyString(domainId)
                ? { domainId: domainId.trim() }
                : {}),
            releaseId: releaseId.trim(),
            version: version.trim(),
            remoteEntry: remoteEntry.trim(),
            metadata: parsedMetadata,
            disabled,
            ...(isNonEmptyString(disabledReason)
                ? { disabledReason: disabledReason.trim() }
                : {}),
            available,
        };
    });
}

export function parseCatalogueSearchPayload(
    value: unknown,
): CatalogueSearchResponse {
    return parsePayload(
        value,
        (record) => {
            const { environment, catalogueRevision, query, total } = record;
            if (
                !isNonEmptyString(environment) ||
                !isInteger(catalogueRevision) ||
                typeof query !== "string" ||
                !isInteger(total)
            ) {
                return undefined;
            }
            const entries = parseList(record["entries"], parseCatalogueEntry);
            if (!entries) {
                return undefined;
            }
            return {
                environment: environment.trim(),
                catalogueRevision,
                query,
                total,
                entries,
            };
        },
        "The catalogue search response was invalid.",
    );
}
