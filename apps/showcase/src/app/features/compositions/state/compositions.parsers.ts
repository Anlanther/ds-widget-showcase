import type {
    CompositionDefinition,
    CompositionExportDocument,
    CompositionImportResult,
    CompositionLink,
    CompositionPlacement,
    CompositionPublication,
    CompositionPublishResult,
    CompositionWorkspace,
    PortableCompositionDefinition,
    PublishedComposition,
    PublishedCompositionsResponse,
} from "../models/composition.model";
import type { ResponseRecord } from "./response-parsing";
import {
    isInteger,
    isIntegerAtLeast,
    isNonEmptyString,
    isStringArray,
    parseList,
    parsePayload,
    parseRecord,
    requireParsed,
    trimAll,
} from "./response-parsing";

function parsePlacement(value: unknown): CompositionPlacement | undefined {
    return parseRecord(value, (record) => {
        const { placementId, widgetType, x, y, cols, rows } = record;
        if (
            !isNonEmptyString(placementId) ||
            !isNonEmptyString(widgetType) ||
            !isIntegerAtLeast(x, 0) ||
            !isIntegerAtLeast(y, 0) ||
            !isIntegerAtLeast(cols, 1) ||
            !isIntegerAtLeast(rows, 1)
        ) {
            return undefined;
        }
        return {
            placementId: placementId.trim(),
            widgetType: widgetType.trim(),
            x,
            y,
            cols,
            rows,
        };
    });
}

function parseLink(value: unknown): CompositionLink | undefined {
    return parseRecord(value, (record) => {
        const { message, publisher, subscribers } = record;
        if (
            !isNonEmptyString(message) ||
            !isNonEmptyString(publisher) ||
            !isStringArray(subscribers)
        ) {
            return undefined;
        }
        return {
            message: message.trim(),
            publisher: publisher.trim(),
            subscribers: trimAll(subscribers),
        };
    });
}

function parseWorkspace(value: unknown): CompositionWorkspace | undefined {
    return parseRecord(value, (record) => {
        const { key, widgetTypes, placements, requiredLinks } = record;
        if (!isNonEmptyString(key) || !isStringArray(widgetTypes)) {
            return undefined;
        }
        const parsedPlacements = parseList(placements, parsePlacement);
        const parsedLinks = parseList(requiredLinks, parseLink);
        if (!parsedPlacements || !parsedLinks) {
            return undefined;
        }
        return {
            key: key.trim(),
            widgetTypes: trimAll(widgetTypes),
            placements: parsedPlacements,
            requiredLinks: parsedLinks,
        };
    });
}

function parsePortableFields(
    record: ResponseRecord,
): PortableCompositionDefinition | undefined {
    const { schemaVersion, workflowId, appId, ownerProjectId, workspaces } =
        record;
    if (
        !isInteger(schemaVersion) ||
        !isNonEmptyString(workflowId) ||
        !isNonEmptyString(appId) ||
        !isNonEmptyString(ownerProjectId) ||
        !Array.isArray(workspaces) ||
        workspaces.length === 0
    ) {
        return undefined;
    }
    const parsedWorkspaces = parseList(workspaces, parseWorkspace);
    if (!parsedWorkspaces) {
        return undefined;
    }
    return {
        schemaVersion,
        workflowId: workflowId.trim(),
        appId: appId.trim(),
        ownerProjectId: ownerProjectId.trim(),
        workspaces: parsedWorkspaces,
    };
}

function parsePortableDefinition(
    value: unknown,
): PortableCompositionDefinition | undefined {
    return parseRecord(value, parsePortableFields);
}

function parseDefinition(value: unknown): CompositionDefinition | undefined {
    return parseRecord(value, (record) => {
        const portable = parsePortableFields(record);
        const { revision, updatedAt } = record;
        if (
            !portable ||
            !isIntegerAtLeast(revision, 0) ||
            !isNonEmptyString(updatedAt)
        ) {
            return undefined;
        }
        return { ...portable, revision, updatedAt };
    });
}

function parsePublication(value: unknown): CompositionPublication | undefined {
    return parseRecord(value, (record) => {
        const {
            environment,
            workflowId,
            appId,
            ownerProjectId,
            definitionRevision,
            publicationRevision,
            catalogueRevision,
            publishedAt,
            publishedBy,
            approvedBy,
            reason,
        } = record;
        if (
            !isNonEmptyString(environment) ||
            !isNonEmptyString(workflowId) ||
            !isNonEmptyString(appId) ||
            !isNonEmptyString(ownerProjectId) ||
            !isIntegerAtLeast(definitionRevision, 1) ||
            !isIntegerAtLeast(publicationRevision, 1) ||
            !isIntegerAtLeast(catalogueRevision, 1) ||
            !isNonEmptyString(publishedAt) ||
            !isNonEmptyString(publishedBy) ||
            !isStringArray(approvedBy) ||
            (reason !== undefined && typeof reason !== "string")
        ) {
            return undefined;
        }
        return {
            environment: environment.trim(),
            workflowId: workflowId.trim(),
            appId: appId.trim(),
            ownerProjectId: ownerProjectId.trim(),
            definitionRevision,
            publicationRevision,
            catalogueRevision,
            publishedAt,
            publishedBy,
            approvedBy: trimAll(approvedBy),
            ...(isNonEmptyString(reason) ? { reason: reason.trim() } : {}),
        };
    });
}

function parsePublishedComposition(
    value: unknown,
): PublishedComposition | undefined {
    return parseRecord(value, (record) => {
        const definition = parseDefinition(record);
        const publication = parsePublication(record["publication"]);
        if (!definition || !publication) {
            return undefined;
        }
        return { ...definition, publication };
    });
}

export function parseCompositionsPayload(
    value: unknown,
): readonly CompositionDefinition[] {
    return requireParsed(
        parseList(value, parseDefinition),
        "The composition response was invalid.",
    );
}

export function parseCompositionPayload(value: unknown): CompositionDefinition {
    return requireParsed(
        parseDefinition(value),
        "The composition save response was invalid.",
    );
}

export function parsePublishedCompositionsPayload(
    value: unknown,
): PublishedCompositionsResponse {
    return parsePayload(
        value,
        (record) => {
            const { environment, catalogueRevision, compositions } = record;
            if (
                !isNonEmptyString(environment) ||
                !isInteger(catalogueRevision) ||
                !Array.isArray(compositions)
            ) {
                return undefined;
            }
            const parsed = parseList(compositions, parsePublishedComposition);
            if (!parsed) {
                return undefined;
            }
            return {
                environment: environment.trim(),
                catalogueRevision,
                compositions: parsed,
            };
        },
        "The published composition response was invalid.",
    );
}

export function parseImportResult(value: unknown): CompositionImportResult {
    return parsePayload(
        value,
        (record) => {
            const { imported, unchanged, revision, dryRun } = record;
            if (
                typeof imported !== "boolean" ||
                typeof unchanged !== "boolean" ||
                !isInteger(revision)
            ) {
                return undefined;
            }
            const definition = parseDefinition(record["definition"]);
            if (!definition) {
                return undefined;
            }
            return {
                imported,
                unchanged,
                revision,
                definition,
                ...(dryRun === true ? { dryRun: true } : {}),
            };
        },
        "The composition import response was invalid.",
    );
}

export function parsePublishResult(value: unknown): CompositionPublishResult {
    return parsePayload(
        value,
        (record) => {
            const { catalogueRevision, dryRun } = record;
            if (!isInteger(catalogueRevision)) {
                return undefined;
            }
            const publication = parsePublication(record["publication"]);
            const definition = parseDefinition(record["definition"]);
            if (!publication || !definition) {
                return undefined;
            }
            return {
                publication,
                definition,
                catalogueRevision,
                ...(dryRun === true ? { dryRun: true } : {}),
            };
        },
        "The composition publish response was invalid.",
    );
}

export function parseExportDocument(value: unknown): CompositionExportDocument {
    return parsePayload(
        value,
        (record) => {
            const { kind, exportVersion, workflowId, revision, exportedAt } =
                record;
            const definition = parsePortableDefinition(record["definition"]);
            if (
                kind !== "composition-export" ||
                !isInteger(exportVersion) ||
                !isNonEmptyString(workflowId) ||
                !isNonEmptyString(exportedAt) ||
                !definition
            ) {
                return undefined;
            }
            return {
                kind: "composition-export",
                exportVersion,
                workflowId: workflowId.trim(),
                ...(isInteger(revision) ? { revision } : {}),
                exportedAt,
                definition,
            };
        },
        "The composition export response was invalid.",
    );
}
