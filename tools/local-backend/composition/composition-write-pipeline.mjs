import { validateCompositionDefinition } from "../../projects/composition/composition.mjs";
import { isRecord } from "../../shared/validation/validation.mjs";
import { authorizeCompositionWrite } from "./composition-authorization.mjs";
import {
    compositionFailure as failure,
    compositionDefinitions,
    ensureCompositionState,
    findCompositionDefinition,
    getCatalogApps,
} from "./composition-records.mjs";

function revisionConflictFailure(existing, expectedRevision, currentRevision) {
    return failure(
        409,
        existing
            ? `Composition revision conflict: expected ${expectedRevision}, current revision is ${currentRevision}.`
            : "Composition does not exist; expectedRevision must be 0.",
    );
}

function validateDefinitionAgainstWorkspace({
    definition,
    state,
    registry,
    catalogue,
    workflowId,
}) {
    return validateCompositionDefinition(definition, {
        apps: getCatalogApps(state),
        catalogue,
        registry,
        workflowId,
    });
}

function storeDefinition(state, definition) {
    const definitions = compositionDefinitions(state);
    const index = definitions.findIndex(
        (item) => item.workflowId === definition.workflowId,
    );
    if (index >= 0) {
        definitions[index] = definition;
    } else {
        definitions.push(definition);
    }
    definitions.sort((first, second) =>
        first.workflowId.localeCompare(second.workflowId),
    );
}

export function prepareCompositionUpdate({
    state,
    registry,
    catalogue,
    workflowId,
    definition,
    existing,
    expectedRevision,
    session,
    nowIso,
    skipAuthorization = false,
}) {
    const currentRevision = existing?.revision ?? 0;
    if (expectedRevision !== undefined && expectedRevision !== currentRevision) {
        return revisionConflictFailure(
            existing,
            expectedRevision,
            currentRevision,
        );
    }
    if (!skipAuthorization) {
        const authorization = authorizeCompositionWrite({
            session,
            registry,
            existing,
            nextOwnerProjectId: definition["ownerProjectId"],
        });
        if (!authorization.ok) {
            return authorization;
        }
    }
    const next = { ...definition, workflowId };
    const errors = validateDefinitionAgainstWorkspace({
        definition: next,
        state,
        registry,
        catalogue,
        workflowId,
    });
    if (errors.length > 0) {
        return failure(400, `Composition is invalid: ${errors[0]}`, errors);
    }
    return {
        ok: true,
        definition: {
            ...next,
            revision: currentRevision + 1,
            updatedAt: nowIso,
        },
        previousRevision: currentRevision,
    };
}

export function commitCompositionDefinition(state, definition, dryRun) {
    if (!dryRun) {
        storeDefinition(state, definition);
    }
}

export function writeCompositionDefinition({
    state,
    registry,
    catalogue,
    workflowId,
    definition,
    expectedRevision,
    session,
    nowIso,
    dryRun = false,
}) {
    ensureCompositionState(state);
    if (!isRecord(definition)) {
        return failure(400, "Composition definition must be a JSON object.");
    }
    if (!Number.isInteger(expectedRevision) || expectedRevision < 0) {
        return failure(400, "expectedRevision must be a non-negative integer.");
    }
    const existing = findCompositionDefinition(state, workflowId);
    const result = prepareCompositionUpdate({
        state,
        registry,
        catalogue,
        workflowId,
        definition,
        existing,
        expectedRevision,
        session,
        nowIso,
    });
    if (!result.ok) {
        return result;
    }
    commitCompositionDefinition(state, result.definition, dryRun);
    return result;
}
