import { computed, signal } from "@angular/core";
import type { Provider } from "@angular/core";
import { fn } from "storybook/test";
import { AccessPolicyStore } from "../../src/app/core/state/access-policy.store";
import {
    accessPolicyId,
    type AccessPolicy,
    type AccessPolicyPrincipals,
    type AccessPolicyResource,
    type AccessPolicyTargets,
} from "../../src/app/core/state/access-policy.model";
import {
    VISIBLE_ACCESS,
    combineAccess,
    type AccessDecision,
    type EffectiveAccess,
    type UserRole,
    type WorkspaceCapabilities,
} from "../../src/app/core/state/access.model";
import { AccessService } from "../../src/app/core/state/access.service";
import {
    createMockAccessPolicyPrincipals,
    createMockAccessPolicyTargets,
    createMockEffectiveAccess,
    createMockWorkspaceCapabilities,
} from "../fixtures";

export interface AccessServiceStubOptions {
    readonly role?: UserRole | null;
    readonly teams?: readonly string[];
    readonly capabilities?: Partial<WorkspaceCapabilities>;
    readonly effectiveAccess?: Partial<EffectiveAccess>;
}

export function createAccessServiceStub(
    options: AccessServiceStubOptions = {},
): AccessService {
    const role = signal<UserRole | null>(
        options.role === undefined ? "workspace-admin" : options.role,
    ).asReadonly();
    const capabilities = signal(
        createMockWorkspaceCapabilities(options.capabilities),
    ).asReadonly();
    const effectiveAccess = signal(
        createMockEffectiveAccess(options.effectiveAccess),
    ).asReadonly();
    const teams = signal(options.teams ?? ["Core"]).asReadonly();
    const appDecision = (appId: string): AccessDecision =>
        effectiveAccess().apps[appId] ?? VISIBLE_ACCESS;
    const workspaceDecision = (
        appId: string,
        workspaceId: string,
    ): AccessDecision =>
        combineAccess(
            appDecision(appId),
            effectiveAccess().workspaces[workspaceId] ?? VISIBLE_ACCESS,
        );
    const widgetDecision = (
        appId: string,
        workspaceId: string,
        widgetType: string,
    ): AccessDecision =>
        combineAccess(
            workspaceDecision(appId, workspaceId),
            effectiveAccess().widgets[workspaceId]?.[widgetType] ??
                VISIBLE_ACCESS,
            effectiveAccess().globalWidgets?.[widgetType] ?? VISIBLE_ACCESS,
        );
    return {
        role,
        teams,
        effectiveAccess,
        isWorkspaceAdmin: computed(() => role() === "workspace-admin"),
        canManageWidgets: computed(() => capabilities().manageWidgets),
        canManageWorkspaces: computed(() => capabilities().manageWorkspaces),
        canManageApps: computed(() => capabilities().manageApps),
        canManageAccess: computed(() => capabilities().manageAccess),
        canSwitchAppChannel: computed(() => capabilities().switchAppChannel),
        appDecision,
        workspaceDecision,
        widgetDecision,
    } as unknown as AccessService;
}

export interface AccessPolicyStoreStubOptions {
    readonly loaded?: boolean;
    readonly loading?: boolean;
    readonly saving?: boolean;
    readonly error?: string | null;
    readonly revision?: number;
    readonly policies?: readonly AccessPolicy[];
    readonly principals?: AccessPolicyPrincipals;
    readonly targets?: AccessPolicyTargets;
}

export function createAccessPolicyStoreStub(
    options: AccessPolicyStoreStubOptions = {},
): AccessPolicyStore {
    const loaded = signal(options.loaded ?? true).asReadonly();
    const loading = signal(options.loading ?? false).asReadonly();
    const saving = signal(options.saving ?? false).asReadonly();
    const error = signal<string | null>(options.error ?? null).asReadonly();
    const revision = signal(options.revision ?? 1).asReadonly();
    const policiesState = signal<readonly AccessPolicy[]>(
        options.policies ?? [],
    );
    const principals = signal(
        options.principals ?? createMockAccessPolicyPrincipals(),
    ).asReadonly();
    const targets = signal(
        options.targets ?? createMockAccessPolicyTargets(),
    ).asReadonly();
    const policyFor = (resource: AccessPolicyResource): AccessPolicy | undefined =>
        policiesState().find((policy) => policy.id === accessPolicyId(resource));
    const savePolicy = fn(async (policy: AccessPolicy): Promise<boolean> => {
        policiesState.update((policies) => [
            ...policies.filter((item) => item.id !== policy.id),
            policy,
        ]);
        return true;
    }).mockName("accessPolicyStore.savePolicy");
    const removePolicy = fn(async (policyId: string): Promise<boolean> => {
        policiesState.update((policies) =>
            policies.filter((item) => item.id !== policyId),
        );
        return true;
    }).mockName("accessPolicyStore.removePolicy");
    return {
        loaded,
        loading,
        saving,
        error,
        revision,
        policies: policiesState.asReadonly(),
        principals,
        targets,
        policyFor,
        savePolicy,
        removePolicy,
        load: fn(async () => undefined).mockName("accessPolicyStore.load"),
        reload: fn(async () => undefined).mockName("accessPolicyStore.reload"),
    } as unknown as AccessPolicyStore;
}

export function accessStoryProviders(
    options: AccessServiceStubOptions = {},
): Provider[] {
    return [
        {
            provide: AccessService,
            useValue: createAccessServiceStub(options),
        },
    ];
}

export function accessPolicyStoryProviders(
    options: AccessPolicyStoreStubOptions = {},
): Provider[] {
    return [
        {
            provide: AccessPolicyStore,
            useValue: createAccessPolicyStoreStub(options),
        },
    ];
}
