import { Service, computed, inject } from "@angular/core";
import {
    EMPTY_ACCESS,
    NO_WORKSPACE_CAPABILITIES,
    VISIBLE_ACCESS,
    combineAccess,
} from "./access.model";
import type { AccessDecision } from "./access.model";
import { AuthService } from "./auth.service";

@Service()
export class AccessService {
    private readonly auth = inject(AuthService);
    readonly effectiveAccess = computed(
        () => this.auth.session()?.access ?? EMPTY_ACCESS,
        { debugName: "access.effectiveAccess" },
    );
    private readonly capabilities = computed(
        () => this.auth.session()?.capabilities ?? NO_WORKSPACE_CAPABILITIES,
        { debugName: "access.capabilities" },
    );

    readonly role = computed(() => this.auth.session()?.role ?? null, {
        debugName: "access.role",
    });
    readonly isWorkspaceAdmin = computed(
        () => this.role() === "workspace-admin",
        { debugName: "access.isWorkspaceAdmin" },
    );
    readonly teams = computed(() => this.auth.session()?.teams ?? [], {
        debugName: "access.teams",
    });
    readonly workflowMaintainerProjects = computed(
        () => this.auth.session()?.workflowMaintainerProjects ?? [],
        { debugName: "access.workflowMaintainerProjects" },
    );
    readonly canManageWidgets = computed(
        () => this.capabilities().manageWidgets,
        { debugName: "access.canManageWidgets" },
    );
    readonly canManageWorkspaces = computed(
        () => this.capabilities().manageWorkspaces,
        { debugName: "access.canManageWorkspaces" },
    );
    readonly canManageApps = computed(() => this.capabilities().manageApps, {
        debugName: "access.canManageApps",
    });
    readonly canManageAccess = computed(
        () => this.capabilities().manageAccess,
        { debugName: "access.canManageAccess" },
    );
    readonly canSwitchAppChannel = computed(
        () => this.capabilities().switchAppChannel,
        { debugName: "access.canSwitchAppChannel" },
    );

    canAuthorComposition(projectId: string): boolean {
        return this.workflowMaintainerProjects().includes(projectId);
    }

    appDecision(appId: string): AccessDecision {
        if (appId.startsWith("created:")) {
            return VISIBLE_ACCESS;
        }
        return this.effectiveAccess().apps[appId] ?? VISIBLE_ACCESS;
    }

    seedTabDecision(tabId: string): AccessDecision {
        return this.appDecision(`seed:${tabId}`);
    }

    workspaceDecision(appId: string, workspaceId: string): AccessDecision {
        return combineAccess(
            this.appDecision(appId),
            this.effectiveAccess().workspaces[workspaceId] ?? VISIBLE_ACCESS,
        );
    }

    widgetDecision(
        appId: string,
        workspaceId: string,
        widgetType: string,
    ): AccessDecision {
        return combineAccess(
            this.workspaceDecision(appId, workspaceId),
            this.effectiveAccess().widgets[workspaceId]?.[widgetType] ??
                VISIBLE_ACCESS,
            this.effectiveAccess().globalWidgets?.[widgetType] ??
                VISIBLE_ACCESS,
        );
    }
}
