import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import { failure } from "../../shared/results/results.mjs";
import {
    findReleaseDescriptor,
    validateReleaseDescriptor,
} from "../release-validation.mjs";
import { appendAudit, ensureReleaseRecords } from "./release-state-access.mjs";
import {
    hasTeamAccess,
    teamsForSession,
} from "./release-action-pipeline.mjs";

export function registerReleaseDescriptor({
    state,
    registry,
    inventory,
    hostProfile,
    workspaceRoot,
    descriptor,
    session,
    nowIso,
}) {
    ensureReleaseRecords(state);
    if (!isRecord(descriptor)) {
        return failure(400, "Release descriptor must be a JSON object.");
    }
    const projectId = descriptor["projectId"];
    const releaseId = descriptor["releaseId"];
    if (!isNonEmptyString(projectId) || !isNonEmptyString(releaseId)) {
        return failure(
            400,
            "Release descriptor requires projectId and releaseId.",
        );
    }
    const record = registry?.get(projectId);
    if (!record) {
        return failure(404, `Unknown project "${projectId}".`);
    }
    const allowedTeams = [
        ...(record.maintainers ?? []),
        ...(record.reviewers ?? []),
    ];
    if (!hasTeamAccess(session, allowedTeams)) {
        return failure(
            403,
            `Registering a "${projectId}" release requires a project maintainer or reviewer team.`,
        );
    }
    const errors = validateReleaseDescriptor(descriptor, {
        fileName: `${releaseId}.json`,
        registry,
        inventory,
        hostProfile,
        workspaceRoot,
    });
    if (errors.length > 0) {
        return failure(400, `Release descriptor is invalid: ${errors[0]}`);
    }
    const existing = findReleaseDescriptor(
        state.releases.descriptors,
        projectId,
        releaseId,
    );
    if (existing) {
        return failure(
            409,
            existing === descriptor ||
                JSON.stringify(existing) === JSON.stringify(descriptor)
                ? `Release "${releaseId}" for project "${projectId}" already exists and is immutable.`
                : `Release "${releaseId}" for project "${projectId}" already exists with different content.`,
        );
    }
    state.releases.descriptors.push(descriptor);
    state.releases.descriptors.sort(
        (first, second) =>
            first.projectId.localeCompare(second.projectId) ||
            first.releaseId.localeCompare(second.releaseId),
    );
    appendAudit(state, {
        action: "register-release",
        environment: null,
        projectId,
        releaseId,
        actor: session?.user?.id ?? "unknown",
        actorTeams: teamsForSession(session).sort(),
        at: nowIso ?? null,
    });
    return { ok: true, descriptor };
}
