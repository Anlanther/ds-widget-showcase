import { DateService } from "../../date-service.mjs";
import { loadConfiguredAppSeeds } from "../../projects/records/app-seeds.mjs";

function configuredSeedApps(now) {
    const { apps, errors } = loadConfiguredAppSeeds();
    if (errors.length > 0) {
        throw new Error(
            `Configured app seeds are invalid:\n- ${errors.join("\n- ")}`,
        );
    }
    return apps.map(({ ownerProjectId: _ownerProjectId, ...app }) => ({
        ...app,
        origin: "builtin",
        workspaces: app.workspaces.map((workspace) => ({
            ...workspace,
            createdAt: now,
            updatedAt: now,
        })),
        createdAt: now,
        updatedAt: now,
    }));
}

/** Returns the initial shared app catalog seeded from reviewed configuration apps. */
export function createSeedCatalog() {
    const now = DateService.nowISO();
    return {
        seeded: true,
        apps: configuredSeedApps(now),
    };
}
