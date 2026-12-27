import { validateCompositionDefinition } from "../../projects/composition/composition.mjs";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import {
    candidateCatalogueFromSnapshot,
    publishAccessErrors,
    publishAvailabilityErrors,
} from "./composition-publish-rules.mjs";
import {
    compositionFailure as failure,
    ensureCompositionState,
    findCompositionDefinition,
    getCatalogApps,
    isWorkflowMaintainer,
    publicationsForEnvironment,
    teamsForSession,
} from "./composition-records.mjs";

export function publishComposition({
    state,
    registry,
    environment,
    workflowId,
    expectedRevision,
    expectedPublicationRevision,
    reason,
    session,
    nowIso,
    dryRun = false,
}) {
    ensureCompositionState(state);
    if (!isNonEmptyString(environment)) {
        return failure(400, "Composition environment is required.");
    }
    const snapshot = state.catalogues?.snapshots?.[environment];
    if (!isRecord(snapshot)) {
        return failure(
            404,
            `No catalogue snapshot exists for environment "${environment}".`,
        );
    }
    const definition = findCompositionDefinition(state, workflowId);
    if (!definition) {
        return failure(404, `Composition "${workflowId}" was not found.`);
    }
    const record = registry?.get?.(definition.ownerProjectId);
    if (!record) {
        return failure(
            400,
            `ownerProjectId "${definition.ownerProjectId}" is not registered in configuration/projects.`,
        );
    }
    if (!record.supportedEnvironments?.includes(environment)) {
        return failure(
            400,
            `Project "${definition.ownerProjectId}" does not support environment "${environment}".`,
        );
    }
    if (!isWorkflowMaintainer(session, record)) {
        return failure(
            403,
            `Publishing a "${definition.ownerProjectId}" composition requires a workflow maintainer team for that project.`,
        );
    }
    if (!Number.isInteger(expectedRevision) || expectedRevision < 0) {
        return failure(400, "expectedRevision must be a non-negative integer.");
    }
    if (
        !Number.isInteger(expectedPublicationRevision) ||
        expectedPublicationRevision < 0
    ) {
        return failure(
            400,
            "expectedPublicationRevision must be a non-negative integer.",
        );
    }
    if (expectedRevision !== definition.revision) {
        return failure(
            409,
            `Composition revision conflict: expected ${expectedRevision}, current revision is ${definition.revision}.`,
        );
    }
    const publications = publicationsForEnvironment(state, environment);
    const existingPublication = publications.find(
        (publication) => publication.workflowId === workflowId,
    );
    const currentPublicationRevision =
        existingPublication?.publicationRevision ?? 0;
    if (expectedPublicationRevision !== currentPublicationRevision) {
        return failure(
            409,
            existingPublication
                ? `Composition publication revision conflict: expected ${expectedPublicationRevision}, current publication revision is ${currentPublicationRevision}.`
                : "Composition has not been published to this environment; expectedPublicationRevision must be 0.",
        );
    }
    const apps = getCatalogApps(state);
    const candidateCatalogue = candidateCatalogueFromSnapshot(snapshot);
    const availabilityErrors = publishAvailabilityErrors({
        definition,
        snapshot,
        environment,
    });
    const accessErrors = publishAccessErrors({
        definition,
        session,
        apps,
    });
    const structuralErrors = validateCompositionDefinition(definition, {
        apps,
        catalogue: candidateCatalogue,
        registry,
        workflowId,
    });
    const errors = [
        ...new Set([
            ...availabilityErrors,
            ...accessErrors,
            ...structuralErrors,
        ]),
    ];
    if (errors.length > 0) {
        return failure(
            400,
            `Composition cannot be published: ${errors[0]}`,
            errors,
        );
    }
    if (dryRun) {
        return {
            ok: true,
            dryRun: true,
            definition,
            publication: existingPublication ?? null,
            catalogueRevision: snapshot.catalogueRevision,
            errors: [],
        };
    }
    const publication = {
        environment,
        workflowId,
        appId: definition.appId,
        ownerProjectId: definition.ownerProjectId,
        definitionRevision: definition.revision,
        publicationRevision: currentPublicationRevision + 1,
        catalogueRevision: snapshot.catalogueRevision,
        publishedAt: nowIso,
        publishedBy: session?.user?.id ?? "unknown",
        approvedBy: teamsForSession(session).sort(),
    };
    if (isNonEmptyString(reason)) {
        publication.reason = reason;
    }
    if (existingPublication) {
        const index = publications.findIndex(
            (item) => item.workflowId === workflowId,
        );
        publications[index] = publication;
    } else {
        publications.push(publication);
    }
    publications.sort((first, second) =>
        first.workflowId.localeCompare(second.workflowId),
    );
    return {
        ok: true,
        definition,
        publication,
        catalogueRevision: snapshot.catalogueRevision,
        errors: [],
    };
}
