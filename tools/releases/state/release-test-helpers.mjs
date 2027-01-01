import {
    loadReleaseConfigurationOrThrow,
    toSeedPointerEnvironments,
} from "../records/configuration.mjs";
import { buildCatalogueSnapshot } from "../records/catalogue.mjs";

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
        const { snapshot } = buildCatalogueSnapshot({
            environment,
            releaseDescriptors: state.releases.descriptors,
            pointers: pointersByEnvironment[environment].pointers,
            disabledEntries: [],
            hostProfile: configuration.hostProfile,
            revision: 1,
            generatedAt: NOW,
        });
        state.catalogues.snapshots[environment] = snapshot;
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
            "showcase-examples",
            "showcase-examples-1.0.0",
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
