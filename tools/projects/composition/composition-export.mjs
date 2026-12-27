import { DateService } from "../../date-service.mjs";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";

export const COMPOSITION_EXPORT_KIND = "composition-export";
export const COMPOSITION_EXPORT_VERSION = 1;

function stripDefinitionMeta(definition) {
    if (!isRecord(definition)) {
        return definition;
    }
    return Object.fromEntries(
        Object.entries(definition).filter(
            ([key]) => key !== "revision" && key !== "updatedAt",
        ),
    );
}

function sortValue(value) {
    if (Array.isArray(value)) {
        return value.map(sortValue);
    }
    if (isRecord(value)) {
        const sorted = {};
        for (const key of Object.keys(value).sort()) {
            sorted[key] = sortValue(value[key]);
        }
        return sorted;
    }
    return value;
}

export function createCompositionExport(definition, { exportedAt } = {}) {
    return {
        kind: COMPOSITION_EXPORT_KIND,
        exportVersion: COMPOSITION_EXPORT_VERSION,
        workflowId: definition?.workflowId,
        revision: definition?.revision,
        exportedAt: isNonEmptyString(exportedAt)
            ? exportedAt
            : DateService.nowISO(),
        definition: stripDefinitionMeta(definition),
    };
}

export function validateCompositionExportDocument(document) {
    const errors = [];
    if (!isRecord(document)) {
        return {
            errors: ["Composition export document must be a JSON object."],
            workflowId: undefined,
            definition: undefined,
        };
    }
    if (document["kind"] !== COMPOSITION_EXPORT_KIND) {
        errors.push(
            `Composition export kind must be "${COMPOSITION_EXPORT_KIND}".`,
        );
    }
    if (document["exportVersion"] !== COMPOSITION_EXPORT_VERSION) {
        errors.push(
            `Unsupported composition export version "${String(document["exportVersion"])}"; expected ${COMPOSITION_EXPORT_VERSION}.`,
        );
    }
    const definition = document["definition"];
    if (!isRecord(definition)) {
        errors.push("Composition export definition must be an object.");
        return { errors, workflowId: undefined, definition: undefined };
    }
    const workflowId = definition["workflowId"];
    if (!isNonEmptyString(workflowId)) {
        errors.push(
            "Composition export definition.workflowId must be a non-empty string.",
        );
    }
    if (
        isNonEmptyString(document["workflowId"]) &&
        isNonEmptyString(workflowId) &&
        document["workflowId"] !== workflowId
    ) {
        errors.push(
            `Composition export workflowId "${document["workflowId"]}" must match definition.workflowId "${workflowId}".`,
        );
    }
    return { errors, workflowId, definition };
}

export function stableCompositionContent(definition) {
    return JSON.stringify(sortValue(stripDefinitionMeta(definition)));
}

export function sameCompositionContent(first, second) {
    return stableCompositionContent(first) === stableCompositionContent(second);
}
