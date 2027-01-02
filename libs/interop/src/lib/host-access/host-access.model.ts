import type { Signal } from "@angular/core";

export type HostAccessLevel = "visible" | "readOnly" | "locked" | "hidden";

export type HostRestrictedAccessLevel = "readOnly" | "locked" | "hidden";

export interface HostAccessPrincipalSelector {
    readonly roles?: readonly string[];
    readonly groups?: readonly string[];
}

export type HostAccessResource =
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

export interface HostAccessRule {
    readonly level: HostRestrictedAccessLevel;
    readonly roles?: readonly string[];
    readonly groups?: readonly string[];
    readonly reason?: string;
}

export type HostWidgetFeatureAction = "create" | "read" | "update" | "delete";

export interface HostWidgetFeatureActionSelector {
    readonly roles?: readonly string[];
    readonly groups?: readonly string[];
}

export interface HostWidgetFeaturePolicy {
    readonly enabled: boolean;
    readonly actions?: Partial<
        Record<HostWidgetFeatureAction, HostWidgetFeatureActionSelector>
    >;
}

export interface HostWidgetFeatureDefinition {
    readonly key: string;
    readonly label: string;
    readonly description?: string;
    readonly actions?: readonly HostWidgetFeatureAction[];
}

export interface HostAccessPolicy {
    readonly id: string;
    readonly resource: HostAccessResource;
    readonly visibleTo?: HostAccessPrincipalSelector;
    readonly audienceReason?: string;
    readonly rules: readonly HostAccessRule[];
    readonly features?: Readonly<Record<string, HostWidgetFeaturePolicy>>;
}

export interface HostAccessAppTarget {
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

export interface HostAccessTargets {
    readonly apps: readonly HostAccessAppTarget[];
    readonly widgetTypes: readonly string[];
    readonly features?: Readonly<
        Record<string, readonly HostWidgetFeatureDefinition[]>
    >;
}

export interface HostAccessPrincipals {
    readonly roles: readonly string[];
    readonly groups: readonly string[];
}

export function hostAccessPolicyId(resource: HostAccessResource): string {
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

export interface HostAccessAdminHandler {
    readonly loaded: Signal<boolean>;
    readonly loading: Signal<boolean>;
    readonly saving: Signal<boolean>;
    readonly error: Signal<string | null>;
    readonly revision: Signal<number>;
    readonly policies: Signal<readonly HostAccessPolicy[]>;
    readonly targets: Signal<HostAccessTargets>;
    readonly principals: Signal<HostAccessPrincipals>;
    savePolicy(policy: HostAccessPolicy): Promise<boolean>;
    removePolicy(policyId: string): Promise<boolean>;
    reload(): Promise<void>;
}
