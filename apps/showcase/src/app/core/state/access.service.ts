import { Service, computed, inject } from "@angular/core";
import { EMPTY_ACCESS, VISIBLE_ACCESS, combineAccess } from "./access.model";
import type { AccessDecision } from "./access.model";
import { AuthService } from "./auth.service";

@Service()
export class AccessService {
    private readonly auth = inject(AuthService);
    private readonly effectiveAccess = computed(
        () => this.auth.session()?.access ?? EMPTY_ACCESS,
        { debugName: "access.effectiveAccess" },
    );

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
        );
    }
}
