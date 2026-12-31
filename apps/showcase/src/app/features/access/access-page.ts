import { Component, inject, signal } from "@angular/core";
import { DsBadge, DsBanner, DsButton, DsPageHeader } from "@design-system/ui";
import { AccessPolicyStore } from "../../core/state/access-policy.store";
import type { AccessPolicyResource } from "../../core/state/access-policy.model";
import { AccessEditorDialog } from "./components/access-editor-dialog/access-editor-dialog";

interface WorkspaceAccessTarget {
    readonly appId: string;
    readonly workspaceKey: string;
}

@Component({
    selector: "app-access-page",
    imports: [
        AccessEditorDialog,
        DsBadge,
        DsBanner,
        DsButton,
        DsPageHeader,
    ],
    templateUrl: "./access-page.html",
    styleUrl: "./access-page.scss",
})
export class AccessPage {
    protected readonly store = inject(AccessPolicyStore);
    protected readonly editingAppId = signal<string | undefined>(undefined, {
        debugName: "accessPage.editingAppId",
    });
    protected readonly editingWorkspace = signal<
        WorkspaceAccessTarget | undefined
    >(undefined, { debugName: "accessPage.editingWorkspace" });

    protected openAppAccess(appId: string): void {
        this.editingWorkspace.set(undefined);
        this.editingAppId.set(appId);
    }

    protected openWorkspaceAccess(
        appId: string,
        workspaceKey: string,
    ): void {
        this.editingAppId.set(undefined);
        this.editingWorkspace.set({ appId, workspaceKey });
    }

    protected closeAppAccess(open: boolean): void {
        if (!open) {
            this.editingAppId.set(undefined);
        }
    }

    protected closeWorkspaceAccess(open: boolean): void {
        if (!open) {
            this.editingWorkspace.set(undefined);
        }
    }

    protected policyLabel(resource: AccessPolicyResource): string {
        const policy = this.store.policyFor(resource);
        if (!policy) {
            return "Visible";
        }
        if (policy.visibleTo) {
            return "Restricted audience";
        }
        const levels = [...new Set(policy.rules.map((rule) => rule.level))];
        return levels.length > 0 ? levels.join(", ") : "Visible";
    }
}
