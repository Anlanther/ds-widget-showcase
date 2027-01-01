import { Service, computed, inject } from "@angular/core";
import type { WidgetFeatureAccess } from "@shared-state/shared-state";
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

    appDecision(appId: string): AccessDecision {
        return this.effectiveAccess().apps[appId] ?? VISIBLE_ACCESS;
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

    widgetFeatureAccess(
        appId: string,
        workspaceId: string,
        widgetType: string,
        featureKey: string,
    ): WidgetFeatureAccess {
        const access = this.effectiveAccess();
        const scoped =
            access.widgetFeatures?.[workspaceId]?.[widgetType]?.[featureKey];
        const global = access.globalWidgetFeatures?.[widgetType]?.[featureKey];
        let enabled = true;
        let read = true;
        let create = true;
        let update = true;
        let remove = true;
        for (const decision of [global, scoped]) {
            if (!decision) {
                continue;
            }
            enabled = enabled && decision.enabled;
            read = read && decision.read;
            create = create && decision.create;
            update = update && decision.update;
            remove = remove && decision.delete;
        }
        const level = this.widgetDecision(appId, workspaceId, widgetType).level;
        if (level === "readOnly") {
            create = false;
            update = false;
            remove = false;
        } else if (level === "locked" || level === "hidden") {
            read = false;
            create = false;
            update = false;
            remove = false;
        }
        const effectiveRead = enabled && read;
        return {
            enabled,
            read: effectiveRead,
            create: effectiveRead && create,
            update: effectiveRead && update,
            delete: effectiveRead && remove,
        };
    }
}
