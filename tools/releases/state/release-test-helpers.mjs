import {
    loadReleaseConfigurationOrThrow,
    toSeedPointerEnvironments,
} from "../records/release-fixtures.mjs";
import { refreshCatalogueSnapshot } from "./release-state-access.mjs";

export const NOW = "2026-12-25T12:00:00.000Z";

export function fixtureContext() {
    const configuration = loadReleaseConfigurationOrThrow();
    const releases = structuredClone(configuration.releases);
    const pointersByEnvironment = toSeedPointerEnvironments(
        configuration.pointersByEnvironment,
    );
    const state = {
        releases: { seeded: true, descriptors: releases },
        releasePointers: {
            seeded: true,
            environments: pointersByEnvironment,
        },
        disabledWidgets: { seeded: true, entries: [] },
        releaseAudit: { seeded: true, entries: [] },
        catalogues: { seeded: true, snapshots: {} },
    };
    for (const environment of Object.keys(pointersByEnvironment)) {
        refreshCatalogueSnapshot(state, environment, {
            hostProfile: configuration.hostProfile,
            generatedAt: NOW,
            bump: false,
        });
    }
    return {
        configuration,
        state,
        context: {
            registry: configuration.registry,
            inventory: configuration.inventory,
            hostProfile: configuration.hostProfile,
            workspaceRoot: configuration.workspaceRoot,
        },
    };
}

export function session(id, teams) {
    return { user: { id }, teams };
}

export function descriptorByRelease(releases, projectId, releaseId) {
    return releases.find(
        (descriptor) =>
            descriptor.projectId === projectId &&
            descriptor.releaseId === releaseId,
    );
}

export function validationContext() {
    const configuration = loadReleaseConfigurationOrThrow();
    const descriptor = structuredClone(
        descriptorByRelease(
            configuration.releases,
            "issuer-research",
            "issuer-research-1.0.0",
        ),
    );
    return {
        configuration,
        descriptor,
        options: {
            registry: configuration.registry,
            inventory: configuration.inventory,
            hostProfile: configuration.hostProfile,
            workspaceRoot: configuration.workspaceRoot,
        },
    };
}
