import { Injectable, computed, inject } from "@angular/core";
import { WidgetCatalog } from "../../core/federation/widget-catalog";
import { AccessService } from "../../core/state/access.service";
import { WidgetStateStore } from "../../core/state/widget-state.store";
import { AppChannelStore } from "../../features/workbench/state/app-channel/app-channel.store";
import { WorkbenchStore } from "../../features/workbench/state/workbench/workbench.store";
import { WorkspaceSelectionStore } from "../../features/workbench/state/workspace-selection/workspace-selection.store";
import type { ShellTab } from "../models/shell-tab.model";
import {
    removedShellCatalogIds,
    type ShellCatalogIdSnapshot,
} from "./shell-catalog-snapshot";

@Injectable()
export class ShellCatalogSync {
    private readonly catalog = inject(WidgetCatalog);
    private readonly workbench = inject(WorkbenchStore);
    private readonly widgetState = inject(WidgetStateStore);
    private readonly appChannels = inject(AppChannelStore);
    private readonly workspaceSelection = inject(WorkspaceSelectionStore);
    private readonly access = inject(AccessService);

    readonly widgetsReady = computed(
        () => Boolean(this.catalog.data()) && !this.workbench.loading(),
        { debugName: "shellCatalogSync.widgetsReady" },
    );

    pruneRemovedCatalogState(
        previous: ShellCatalogIdSnapshot,
        current: ShellCatalogIdSnapshot,
    ): void {
        const removed = removedShellCatalogIds(previous, current);
        const access = this.access.effectiveAccess();
        for (const workspaceId of removed.workspaceIds) {
            if (access.workspaces[workspaceId]?.level === "hidden") {
                continue;
            }
            this.workbench.removeWorkspace(workspaceId);
            this.widgetState.removeWorkspace(workspaceId);
            this.workspaceSelection.clearWorkspace(workspaceId);
        }
        for (const appId of removed.appIds) {
            if (this.access.appDecision(appId).level === "hidden") {
                continue;
            }
            this.appChannels.removeApp(appId);
        }
    }

    ensureAppWidgets(tab: ShellTab): void {
        for (const workspace of tab.workspaces) {
            const widgetTypes = workspace.widgetTypes;
            if (!widgetTypes?.length) {
                continue;
            }
            for (const widgetType of widgetTypes) {
                const definition = this.catalog
                    .definitions()
                    .find((item) => item.type === widgetType);
                if (definition) {
                    this.workbench.ensureWidgetFromDefinition(
                        workspace.id,
                        definition,
                    );
                }
            }
        }
    }
}
