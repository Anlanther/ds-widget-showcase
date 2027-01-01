import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Service, inject } from "@angular/core";
import { firstValueFrom } from "rxjs";
import { isWidgetFeatureAction } from "@shared-state/shared-state";
import type { WidgetFeatureAction } from "@shared-state/shared-state";
import { isUserRole } from "../state/access.model";
import type { UserRole } from "../state/access.model";
import type {
    AccessPolicy,
    AccessPolicyAdminPayload,
    AccessPolicyPrincipals,
    AccessPolicyResource,
    AccessPolicyRule,
    AccessPolicySaveResult,
    AccessPolicyTargets,
    AccessPrincipalSelector,
    RestrictedAccessLevel,
    WidgetFeatureActionSelector,
    WidgetFeaturePolicy,
} from "../state/access-policy.model";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is readonly string[] {
    return Array.isArray(value) && value.every(isNonEmptyString);
}

function parseStringArray(value: unknown): readonly string[] | undefined {
    if (value === undefined) {
        return undefined;
    }
    return isStringArray(value) ? value.map((item) => item.trim()) : undefined;
}

function parseRoleArray(value: unknown): readonly UserRole[] | undefined {
    if (value === undefined) {
        return undefined;
    }
    if (!Array.isArray(value)) {
        return undefined;
    }
    const roles: UserRole[] = [];
    for (const role of value) {
        if (!isUserRole(role)) {
            return undefined;
        }
        roles.push(role);
    }
    return roles;
}

function parseSelector(value: unknown): AccessPrincipalSelector | undefined {
    if (value === undefined) {
        return undefined;
    }
    if (!isRecord(value)) {
        return undefined;
    }
    const roles = parseRoleArray(value["roles"]);
    const groups = parseStringArray(value["groups"]);
    if (
        (value["roles"] !== undefined && !roles) ||
        (value["groups"] !== undefined && !groups)
    ) {
        return undefined;
    }
    if (!roles?.length && !groups?.length) {
        return undefined;
    }
    return {
        ...(roles?.length ? { roles } : {}),
        ...(groups?.length ? { groups } : {}),
    };
}

function parseResource(value: unknown): AccessPolicyResource | undefined {
    if (!isRecord(value) || !isNonEmptyString(value["kind"])) {
        return undefined;
    }
    const kind = value["kind"].trim();
    if (kind === "app" && isNonEmptyString(value["appId"])) {
        return { kind: "app", appId: value["appId"].trim() };
    }
    if (
        kind === "workspace" &&
        isNonEmptyString(value["appId"]) &&
        isNonEmptyString(value["workspaceKey"])
    ) {
        return {
            kind: "workspace",
            appId: value["appId"].trim(),
            workspaceKey: value["workspaceKey"].trim(),
        };
    }
    if (kind === "widget" && isNonEmptyString(value["widgetType"])) {
        const hasApp = value["appId"] !== undefined;
        const hasWorkspace = value["workspaceKey"] !== undefined;
        if (hasApp !== hasWorkspace) {
            return undefined;
        }
        const rawAppId = value["appId"];
        const rawWorkspaceKey = value["workspaceKey"];
        if (
            hasApp &&
            (!isNonEmptyString(rawAppId) || !isNonEmptyString(rawWorkspaceKey))
        ) {
            return undefined;
        }
        return {
            kind: "widget",
            widgetType: value["widgetType"].trim(),
            ...(hasApp &&
            isNonEmptyString(rawAppId) &&
            isNonEmptyString(rawWorkspaceKey)
                ? {
                      appId: rawAppId.trim(),
                      workspaceKey: rawWorkspaceKey.trim(),
                  }
                : {}),
        };
    }
    return undefined;
}

function parseRule(value: unknown): AccessPolicyRule | undefined {
    if (!isRecord(value) || !isNonEmptyString(value["level"])) {
        return undefined;
    }
    const level = value["level"].trim();
    if (level !== "readOnly" && level !== "locked" && level !== "hidden") {
        return undefined;
    }
    const roles = parseRoleArray(value["roles"]);
    const groups = parseStringArray(value["groups"]);
    if (
        (value["roles"] !== undefined && !roles) ||
        (value["groups"] !== undefined && !groups) ||
        (!roles?.length && !groups?.length)
    ) {
        return undefined;
    }
    if (value["reason"] !== undefined && typeof value["reason"] !== "string") {
        return undefined;
    }
    const reason =
        typeof value["reason"] === "string" ? value["reason"].trim() : "";
    return {
        level: level as RestrictedAccessLevel,
        ...(roles?.length ? { roles } : {}),
        ...(groups?.length ? { groups } : {}),
        ...(reason ? { reason } : {}),
    };
}

function parseFeatureActionSelector(
    value: unknown,
): WidgetFeatureActionSelector | undefined {
    if (!isRecord(value)) {
        return undefined;
    }
    const roles = parseRoleArray(value["roles"]);
    const groups = parseStringArray(value["groups"]);
    if (
        (value["roles"] !== undefined && !roles) ||
        (value["groups"] !== undefined && !groups)
    ) {
        return undefined;
    }
    return {
        ...(roles?.length ? { roles } : {}),
        ...(groups?.length ? { groups } : {}),
    };
}

function parseFeaturePolicy(value: unknown): WidgetFeaturePolicy | undefined {
    if (!isRecord(value)) {
        return undefined;
    }
    const enabled = value["enabled"] === undefined ? true : value["enabled"];
    if (typeof enabled !== "boolean") {
        return undefined;
    }
    let actions:
        | Partial<Record<WidgetFeatureAction, WidgetFeatureActionSelector>>
        | undefined;
    if (value["actions"] !== undefined) {
        if (!isRecord(value["actions"])) {
            return undefined;
        }
        actions = {};
        for (const [actionName, rawSelector] of Object.entries(
            value["actions"],
        )) {
            if (!isWidgetFeatureAction(actionName)) {
                return undefined;
            }
            const selector = parseFeatureActionSelector(rawSelector);
            if (!selector) {
                return undefined;
            }
            actions[actionName] = selector;
        }
    }
    return {
        enabled,
        ...(actions && Object.keys(actions).length > 0 ? { actions } : {}),
    };
}

function parseFeatures(
    value: unknown,
): Readonly<Record<string, WidgetFeaturePolicy>> | undefined {
    if (value === undefined) {
        return undefined;
    }
    if (!isRecord(value)) {
        return undefined;
    }
    const features: Record<string, WidgetFeaturePolicy> = {};
    for (const [rawKey, rawFeature] of Object.entries(value)) {
        const key = rawKey.trim();
        const feature = parseFeaturePolicy(rawFeature);
        if (!key || !feature) {
            return undefined;
        }
        features[key] = feature;
    }
    return features;
}

function parsePolicy(value: unknown): AccessPolicy | undefined {
    if (
        !isRecord(value) ||
        !isNonEmptyString(value["id"]) ||
        !Array.isArray(value["rules"])
    ) {
        return undefined;
    }
    const resource = parseResource(value["resource"]);
    if (!resource) {
        return undefined;
    }
    const visibleTo = parseSelector(value["visibleTo"]);
    if (value["visibleTo"] !== undefined && !visibleTo) {
        return undefined;
    }
    if (
        value["audienceReason"] !== undefined &&
        typeof value["audienceReason"] !== "string"
    ) {
        return undefined;
    }
    const rules: AccessPolicyRule[] = [];
    for (const rawRule of value["rules"]) {
        const rule = parseRule(rawRule);
        if (!rule) {
            return undefined;
        }
        rules.push(rule);
    }
    const audienceReason =
        typeof value["audienceReason"] === "string"
            ? value["audienceReason"].trim()
            : "";
    const features = parseFeatures(value["features"]);
    if (value["features"] !== undefined && !features) {
        return undefined;
    }
    return {
        id: value["id"].trim(),
        resource,
        ...(visibleTo ? { visibleTo } : {}),
        ...(audienceReason ? { audienceReason } : {}),
        rules,
        ...(features ? { features } : {}),
    };
}

function parseTargets(value: unknown): AccessPolicyTargets | undefined {
    if (!isRecord(value) || !Array.isArray(value["apps"])) {
        return undefined;
    }
    const apps = [];
    for (const rawApp of value["apps"]) {
        if (
            !isRecord(rawApp) ||
            !isNonEmptyString(rawApp["id"]) ||
            !isNonEmptyString(rawApp["slug"]) ||
            !isNonEmptyString(rawApp["name"]) ||
            !isNonEmptyString(rawApp["icon"]) ||
            !Array.isArray(rawApp["workspaces"])
        ) {
            return undefined;
        }
        const workspaces = [];
        for (const rawWorkspace of rawApp["workspaces"]) {
            if (
                !isRecord(rawWorkspace) ||
                !isNonEmptyString(rawWorkspace["key"]) ||
                !isNonEmptyString(rawWorkspace["label"]) ||
                typeof rawWorkspace["description"] !== "string"
            ) {
                return undefined;
            }
            workspaces.push({
                key: rawWorkspace["key"].trim(),
                label: rawWorkspace["label"].trim(),
                description: rawWorkspace["description"].trim(),
            });
        }
        apps.push({
            id: rawApp["id"].trim(),
            slug: rawApp["slug"].trim(),
            name: rawApp["name"].trim(),
            icon: rawApp["icon"].trim(),
            workspaces,
        });
    }
    if (!isStringArray(value["widgetTypes"])) {
        return undefined;
    }
    return {
        apps,
        widgetTypes: value["widgetTypes"].map((item) => item.trim()),
    };
}

function parsePrincipals(value: unknown): AccessPolicyPrincipals | undefined {
    if (!isRecord(value) || !Array.isArray(value["roles"])) {
        return undefined;
    }
    const roles: UserRole[] = [];
    for (const role of value["roles"]) {
        if (!isUserRole(role)) {
            return undefined;
        }
        roles.push(role);
    }
    if (!isStringArray(value["groups"])) {
        return undefined;
    }
    return {
        roles,
        groups: value["groups"].map((item) => item.trim()),
    };
}

function parseAdminPayload(value: unknown): AccessPolicyAdminPayload {
    if (
        !isRecord(value) ||
        typeof value["schemaVersion"] !== "number" ||
        typeof value["revision"] !== "number" ||
        !Array.isArray(value["policies"])
    ) {
        throw new Error("The access policy response was invalid.");
    }
    const policies = [];
    for (const rawPolicy of value["policies"]) {
        const policy = parsePolicy(rawPolicy);
        if (!policy) {
            throw new Error("The access policy response was invalid.");
        }
        policies.push(policy);
    }
    const principals = parsePrincipals(value["principals"]);
    const targets = parseTargets(value["targets"]);
    if (!principals || !targets) {
        throw new Error("The access policy response was invalid.");
    }
    return {
        schemaVersion: value["schemaVersion"],
        revision: value["revision"],
        policies,
        principals,
        targets,
    };
}

function toRequestError(error: unknown): Error {
    if (error instanceof HttpErrorResponse) {
        if (isRecord(error.error) && typeof error.error["error"] === "string") {
            return new Error(error.error["error"]);
        }
        return new Error(`Request failed with status ${error.status}.`);
    }
    return error instanceof Error ? error : new Error("Request failed.");
}

@Service()
export class AccessPolicyApi {
    private readonly http = inject(HttpClient);

    async load(): Promise<AccessPolicyAdminPayload> {
        try {
            const response = await firstValueFrom(
                this.http.get<unknown>("/api/access-policies"),
            );
            return parseAdminPayload(response);
        } catch (error: unknown) {
            throw toRequestError(error);
        }
    }

    async save(
        policy: AccessPolicy,
        expectedRevision: number,
    ): Promise<AccessPolicySaveResult> {
        try {
            const response = await firstValueFrom(
                this.http.put<unknown>("/api/access-policies", {
                    expectedRevision,
                    policy: {
                        resource: policy.resource,
                        ...(policy.visibleTo
                            ? { visibleTo: policy.visibleTo }
                            : {}),
                        ...(policy.audienceReason
                            ? { audienceReason: policy.audienceReason }
                            : {}),
                        rules: policy.rules,
                        ...(policy.features
                            ? { features: policy.features }
                            : {}),
                    },
                }),
            );
            if (
                !isRecord(response) ||
                typeof response["revision"] !== "number"
            ) {
                throw new Error("The access policy response was invalid.");
            }
            const rawPolicy = response["policy"];
            let savedPolicy: AccessPolicy | null = null;
            if (rawPolicy !== null) {
                const parsed = parsePolicy(rawPolicy);
                if (!parsed) {
                    throw new Error("The access policy response was invalid.");
                }
                savedPolicy = parsed;
            }
            return { revision: response["revision"], policy: savedPolicy };
        } catch (error: unknown) {
            throw toRequestError(error);
        }
    }

    async remove(
        policyId: string,
        expectedRevision: number,
    ): Promise<{ readonly revision: number }> {
        try {
            const response = await firstValueFrom(
                this.http.delete<unknown>(
                    `/api/access-policies/${encodeURIComponent(policyId)}`,
                    { body: { expectedRevision } },
                ),
            );
            if (
                !isRecord(response) ||
                typeof response["revision"] !== "number"
            ) {
                throw new Error("The access policy response was invalid.");
            }
            return { revision: response["revision"] };
        } catch (error: unknown) {
            throw toRequestError(error);
        }
    }
}
