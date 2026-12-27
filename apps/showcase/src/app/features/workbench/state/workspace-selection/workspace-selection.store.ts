import { Injectable, signal } from "@angular/core";

/**
 * Route-scoped workspace selection keyed by shell tab ID.
 * WorkspacePage reads the selection for its tab and the host command bridge
 * can target a workspace before or after activating an app tab.
 */
@Injectable()
export class WorkspaceSelectionStore {
    private readonly selections = signal<ReadonlyMap<string, string>>(
        new Map(),
        { debugName: "workspaceSelection.selections" },
    );

    selectedWorkspaceId(tabId: string): string | undefined {
        return this.selections().get(tabId);
    }

    selectWorkspace(tabId: string, workspaceId: string): void {
        if (!tabId || !workspaceId) {
            return;
        }
        if (this.selections().get(tabId) === workspaceId) {
            return;
        }
        this.selections.update((current) => {
            const next = new Map(current);
            next.set(tabId, workspaceId);
            return next;
        });
    }

    clearTab(tabId: string): void {
        if (!this.selections().has(tabId)) {
            return;
        }
        this.selections.update((current) => {
            const next = new Map(current);
            next.delete(tabId);
            return next;
        });
    }

    clearWorkspace(workspaceId: string): void {
        if (![...this.selections().values()].includes(workspaceId)) {
            return;
        }
        this.selections.update((current) => {
            const next = new Map<string, string>();
            for (const [tabId, selectedId] of current) {
                if (selectedId !== workspaceId) {
                    next.set(tabId, selectedId);
                }
            }
            return next;
        });
    }
}
