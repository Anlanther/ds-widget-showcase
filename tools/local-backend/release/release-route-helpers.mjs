import { loadReleaseConfigurationOrThrow } from "../../releases/records/release-fixtures.mjs";
import { disabledWidgetEntries } from "../../releases/release-state.mjs";
import { isRecord } from "../../shared/validation/validation.mjs";
import { HttpError, readJsonBody } from "../http/http.mjs";

export function releaseContext() {
    try {
        return loadReleaseConfigurationOrThrow();
    } catch (error) {
        throw new HttpError(
            500,
            error instanceof Error
                ? error.message
                : "Release configuration is invalid.",
        );
    }
}

export function requireReleaseResult(result) {
    if (!result.ok) {
        throw new HttpError(result.status, result.error);
    }
    return result;
}

export async function readReleasePayload(req, message) {
    const body = await readJsonBody(req);
    if (!isRecord(body)) {
        throw new HttpError(400, message);
    }
    return body;
}

export function disabledWidgetsInEnvironment(state, environment) {
    return disabledWidgetEntries(state).filter(
        (entry) => entry.environment === environment,
    );
}
