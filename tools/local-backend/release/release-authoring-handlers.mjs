import { DateService } from "../../date-service.mjs";
import {
    promoteProjectRelease,
    registerReleaseDescriptor,
    rollbackProjectRelease,
    setWidgetDisabled,
} from "../../releases/release-state.mjs";
import { isNonEmptyString } from "../../shared/validation/validation.mjs";
import { readJsonBody, respondJson } from "../http/http.mjs";
import {
    disabledWidgetsInEnvironment,
    readReleasePayload,
    releaseContext,
    requireReleaseResult,
} from "./release-route-helpers.mjs";

export function createReleaseAuthoringHandlers({ store, requireSession }) {
    async function registerRelease({ req, res, state }) {
        const session = await requireSession(req);
        const descriptor = await readJsonBody(req);
        const { registry, inventory, hostProfile, workspaceRoot } =
            releaseContext();
        const result = requireReleaseResult(
            registerReleaseDescriptor({
                state,
                registry,
                inventory,
                hostProfile,
                workspaceRoot,
                descriptor,
                session,
                nowIso: DateService.nowISO(),
            }),
        );
        await store.save();
        respondJson(req, res, 201, result.descriptor);
    }

    async function promotePointer({ req, res, state, params }) {
        const session = await requireSession(req);
        const body = await readReleasePayload(
            req,
            "Release pointer write payload must be an object.",
        );
        const { registry, inventory, hostProfile, workspaceRoot } =
            releaseContext();
        const result = requireReleaseResult(
            promoteProjectRelease({
                state,
                registry,
                inventory,
                hostProfile,
                workspaceRoot,
                environment: params.environment,
                projectId: params.projectId,
                releaseId: body["releaseId"],
                expectedRevision: body["expectedRevision"],
                reason: isNonEmptyString(body["reason"])
                    ? body["reason"]
                    : undefined,
                session,
                nowIso: DateService.nowISO(),
            }),
        );
        await store.save();
        respondJson(req, res, 200, {
            pointer: result.pointer,
            catalogueRevision: result.catalogue.catalogueRevision,
            audit: result.auditEntry,
        });
    }

    async function rollbackPointer({ req, res, state, params }) {
        const session = await requireSession(req);
        const body = await readReleasePayload(
            req,
            "Release rollback payload must be an object.",
        );
        const { registry, inventory, hostProfile, workspaceRoot } =
            releaseContext();
        const result = requireReleaseResult(
            rollbackProjectRelease({
                state,
                registry,
                inventory,
                hostProfile,
                workspaceRoot,
                environment: params.environment,
                projectId: params.projectId,
                expectedRevision: body["expectedRevision"],
                failedReleaseId: isNonEmptyString(body["failedReleaseId"])
                    ? body["failedReleaseId"]
                    : undefined,
                reason: isNonEmptyString(body["reason"])
                    ? body["reason"]
                    : undefined,
                session,
                nowIso: DateService.nowISO(),
            }),
        );
        await store.save();
        respondJson(req, res, 200, {
            pointer: result.pointer,
            catalogueRevision: result.catalogue.catalogueRevision,
            audit: result.auditEntry,
        });
    }

    async function setWidgetAvailability({ req, res, state, params }) {
        const session = await requireSession(req);
        const body = await readReleasePayload(
            req,
            "Widget availability payload must be an object.",
        );
        const { registry, hostProfile } = releaseContext();
        const result = requireReleaseResult(
            setWidgetDisabled({
                state,
                registry,
                hostProfile,
                environment: params.environment,
                widgetType: params.widgetType,
                disabled: body["disabled"],
                expectedCatalogueRevision: body["expectedCatalogueRevision"],
                reason: body["reason"],
                session,
                nowIso: DateService.nowISO(),
            }),
        );
        await store.save();
        respondJson(req, res, 200, {
            catalogueRevision: result.catalogue.catalogueRevision,
            disabledWidgets: disabledWidgetsInEnvironment(
                state,
                params.environment,
            ),
            audit: result.auditEntry,
        });
    }

    return {
        registerRelease,
        promotePointer,
        rollbackPointer,
        setWidgetAvailability,
    };
}
