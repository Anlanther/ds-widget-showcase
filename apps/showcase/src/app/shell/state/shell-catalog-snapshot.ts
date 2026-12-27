import { appTabId, appWorkspaceId } from "../../core/state/app-identity";
import type { CatalogApp } from "../../features/apps/models/catalog-app.model";

export interface ShellCatalogIdSnapshot {
    readonly appIds: ReadonlySet<string>;
    readonly workspaceIds: ReadonlySet<string>;
}

export interface RemovedShellCatalogIds {
    readonly appIds: readonly string[];
    readonly workspaceIds: readonly string[];
}

export function snapshotShellCatalogIds(
    apps: readonly CatalogApp[],
): ShellCatalogIdSnapshot {
    const appIds = new Set<string>();
    const workspaceIds = new Set<string>();
    for (const app of apps) {
        appIds.add(app.id);
        for (const workspace of app.workspaces) {
            workspaceIds.add(appWorkspaceId(appTabId(app.id), workspace.key));
        }
    }
    return { appIds, workspaceIds };
}

export function removedShellCatalogIds(
    previous: ShellCatalogIdSnapshot,
    current: ShellCatalogIdSnapshot,
): RemovedShellCatalogIds {
    return {
        appIds: [...previous.appIds].filter((id) => !current.appIds.has(id)),
        workspaceIds: [...previous.workspaceIds].filter(
            (id) => !current.workspaceIds.has(id),
        ),
    };
}
