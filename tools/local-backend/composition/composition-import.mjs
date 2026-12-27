import {
    sameCompositionContent,
    validateCompositionExportDocument,
} from "../../projects/composition/composition-export.mjs";
import {
    commitCompositionDefinition,
    prepareCompositionUpdate,
} from "./composition-write-pipeline.mjs";
import {
    compositionFailure as failure,
    ensureCompositionState,
    findCompositionDefinition,
} from "./composition-records.mjs";

export function importComposition({
    state,
    registry,
    catalogue,
    document,
    expectedRevision,
    session,
    nowIso,
    dryRun = false,
    skipAuthorization = false,
    requireExpectedRevision = true,
    seed = false,
}) {
    ensureCompositionState(state);
    const validated = validateCompositionExportDocument(document);
    if (validated.errors.length > 0) {
        return failure(400, validated.errors[0], validated.errors);
    }
    const definition = validated.definition;
    const workflowId = validated.workflowId;
    if (
        expectedRevision !== undefined &&
        (!Number.isInteger(expectedRevision) || expectedRevision < 0)
    ) {
        return failure(400, "expectedRevision must be a non-negative integer.");
    }
    const existing = findCompositionDefinition(state, workflowId);
    if (requireExpectedRevision && expectedRevision === undefined) {
        return failure(400, "Composition import requires expectedRevision.");
    }
    const update = prepareCompositionUpdate({
        state,
        registry,
        catalogue,
        workflowId,
        definition,
        existing,
        expectedRevision,
        session,
        nowIso,
        skipAuthorization,
    });
    if (!update.ok) {
        return update;
    }
    if (existing && sameCompositionContent(existing, definition)) {
        return {
            ok: true,
            imported: false,
            unchanged: true,
            seed,
            definition: existing,
            revision: existing.revision,
            errors: [],
        };
    }
    commitCompositionDefinition(state, update.definition, dryRun);
    return {
        ok: true,
        imported: true,
        unchanged: false,
        seed,
        definition: update.definition,
        previousRevision: existing?.revision ?? null,
        revision: update.definition.revision,
        errors: [],
    };
}
