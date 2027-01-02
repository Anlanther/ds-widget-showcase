import type {
    WidgetFeatureAction,
    WidgetFeatureDefinition,
} from "@shared-state/shared-state";
import type { UserRole } from "./access.model";

export type RestrictedAccessLevel = "readOnly" | "locked" | "hidden";

export interface AccessPrincipalSelector {
    readonly roles?: readonly UserRole[];
    readonly groups?: readonly string[];
}

export type AccessPolicyResource =
    | { readonly kind: "app"; readonly appId: string }
    | {
          readonly kind: "workspace";
          readonly appId: string;
          readonly workspaceKey: string;
      }
    | {
          readonly kind: "widget";
          readonly widgetType: string;
          readonly appId?: string;
          readonly workspaceKey?: string;
      };

export interface AccessPolicyRule {
    readonly level: RestrictedAccessLevel;
    readonly roles?: readonly UserRole[];
    readonly groups?: readonly string[];
    readonly reason?: string;
}

export interface WidgetFeatureActionSelector {
    readonly roles?: readonly UserRole[];
    readonly groups?: readonly string[];
}

export interface WidgetFeaturePolicy {
    readonly enabled: boolean;
    readonly actions?: Partial<
        Record<WidgetFeatureAction, WidgetFeatureActionSelector>
    >;
}

export interface AccessPolicy {
    readonly id: string;
    readonly resource: AccessPolicyResource;
    readonly visibleTo?: AccessPrincipalSelector;
    readonly audienceReason?: string;
    readonly rules: readonly AccessPolicyRule[];
    readonly features?: Readonly<Record<string, WidgetFeaturePolicy>>;
}

export interface AccessPolicyAppTarget {
    readonly id: string;
    readonly slug: string;
    readonly name: string;
    readonly icon: string;
    readonly workspaces: readonly {
        readonly key: string;
        readonly label: string;
        readonly description: string;
    }[];
}

export interface AccessPolicyTargets {
    readonly apps: readonly AccessPolicyAppTarget[];
    readonly widgetTypes: readonly string[];
    readonly features?: Readonly<
        Record<string, readonly WidgetFeatureDefinition[]>
    >;
}

export interface AccessPolicyPrincipals {
    readonly roles: readonly UserRole[];
    readonly groups: readonly string[];
}

export interface AccessPolicyAdminPayload {
    readonly schemaVersion: number;
    readonly revision: number;
    readonly policies: readonly AccessPolicy[];
    readonly principals: AccessPolicyPrincipals;
    readonly targets: AccessPolicyTargets;
}

export interface AccessPolicySaveResult {
    readonly revision: number;
    readonly policy: AccessPolicy | null;
}

export function accessPolicyId(resource: AccessPolicyResource): string {
    if (resource.kind === "app") {
        return `app:${resource.appId}`;
    }
    if (resource.kind === "workspace") {
        return `workspace:${resource.appId}:${resource.workspaceKey}`;
    }
    return resource.appId
        ? `widget:${resource.appId}:${resource.workspaceKey}:${resource.widgetType}`
        : `widget:${resource.widgetType}`;
}

export function accessPolicyResourceLabel(
    resource: AccessPolicyResource,
    apps: readonly AccessPolicyAppTarget[],
): string {
    if (resource.kind === "app") {
        const app = apps.find((item) => item.id === resource.appId);
        return app ? `${app.name} app` : resource.appId;
    }
    if (resource.kind === "workspace") {
        const app = apps.find((item) => item.id === resource.appId);
        const workspace = app?.workspaces.find(
            (item) => item.key === resource.workspaceKey,
        );
        return app
            ? `${app.name} / ${workspace?.label ?? resource.workspaceKey}`
            : `${resource.appId} / ${resource.workspaceKey}`;
    }
    return resource.appId
        ? `${resource.widgetType} in ${resource.appId}:${resource.workspaceKey}`
        : `${resource.widgetType} widget`;
}
