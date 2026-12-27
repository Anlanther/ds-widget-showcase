import { DateService } from "../../date-service.mjs";
import { createCompositionExport } from "../../projects/composition/composition-export.mjs";
import { isRecord } from "../../shared/validation/validation.mjs";
import { HttpError, respondJson } from "../http/http.mjs";
import {
    compositionContext,
    readCompositionPayload,
    requireCompositionResult,
    requireVisibleCompositionDefinition,
} from "./composition-route-helpers.mjs";
import {
    compositionDefinitions,
    importComposition,
    writeCompositionDefinition,
} from "../composition-state.mjs";
import { visibleCompositionDefinitions } from "./composition-visibility.mjs";

export function createCompositionAuthoringHandlers({ store, requireSession }) {
    async function listCompositions({ req, res, state }) {
        const session = await requireSession(req);
        respondJson(
            req,
            res,
            200,
            visibleCompositionDefinitions(
                session,
                compositionDefinitions(state),
            ),
        );
    }

    async function getComposition({ req, res, state, params }) {
        const session = await requireSession(req);
        const definition = requireVisibleCompositionDefinition(
            state,
            session,
            params.workflowId,
        );
        respondJson(req, res, 200, definition);
    }

    async function exportComposition({ req, res, state, params }) {
        const session = await requireSession(req);
        const definition = requireVisibleCompositionDefinition(
            state,
            session,
            params.workflowId,
        );
        respondJson(
            req,
            res,
            200,
            createCompositionExport(definition, {
                exportedAt: DateService.nowISO(),
            }),
        );
    }

    async function writeComposition({ req, res, state, params }) {
        const session = await requireSession(req);
        const body = await readCompositionPayload(
            req,
            "Composition write payload must be an object.",
        );
        const expectedRevision = body["expectedRevision"];
        const definition = body["definition"];
        if (
            !Number.isInteger(expectedRevision) ||
            expectedRevision < 0 ||
            !isRecord(definition)
        ) {
            throw new HttpError(
                400,
                "Composition writes require expectedRevision and a definition object.",
            );
        }
        const context = compositionContext();
        const result = requireCompositionResult(
            writeCompositionDefinition({
                state,
                registry: context.registry,
                catalogue: context.catalogue,
                workflowId: params.workflowId,
                definition,
                expectedRevision,
                session,
                nowIso: DateService.nowISO(),
            }),
        );
        await store.save();
        respondJson(req, res, 200, result.definition);
    }

    async function importCompositionDocument({ req, res, state }) {
        const session = await requireSession(req);
        const body = await readCompositionPayload(
            req,
            "Composition import payload must be an object.",
        );
        const document = isRecord(body["document"])
            ? body["document"]
            : body;
        const dryRun = body["dryRun"] === true;
        const context = compositionContext();
        const result = requireCompositionResult(
            importComposition({
                state,
                registry: context.registry,
                catalogue: context.catalogue,
                document,
                expectedRevision: body["expectedRevision"],
                session,
                nowIso: DateService.nowISO(),
                dryRun,
                requireExpectedRevision: true,
            }),
        );
        if (result.imported && !dryRun) {
            await store.save();
        }
        respondJson(req, res, 200, {
            imported: result.imported,
            unchanged: result.unchanged,
            revision: result.revision,
            definition: result.definition,
            ...(dryRun ? { dryRun: true } : {}),
        });
    }

    return {
        listCompositions,
        getComposition,
        exportComposition,
        writeComposition,
        importCompositionDocument,
    };
}
