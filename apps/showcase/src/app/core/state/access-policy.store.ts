import { Injectable, computed, effect, inject, signal } from "@angular/core";
import type { WidgetFeatureDefinition } from "@shared-state/shared-state";
import { AccessPolicyApi } from "../backend/access-policy-api";
import { WidgetCatalog } from "../federation/widget-catalog";
import { AppCatalogStore } from "../../features/apps/state/app-catalog/app-catalog.store";
import { AccessService } from "./access.service";
import { AuthService } from "./auth.service";
import type {
    AccessPolicy,
    AccessPolicyPrincipals,
    AccessPolicyResource,
    AccessPolicyTargets,
} from "./access-policy.model";
import { accessPolicyId } from "./access-policy.model";

const EMPTY_TARGETS: AccessPolicyTargets = { apps: [], widgetTypes: [] };
const EMPTY_PRINCIPALS: AccessPolicyPrincipals = { roles: [], groups: [] };

/**
 * Route-scoped admin owner for persisted access policies.
 * Loads unfiltered targets and policies for admins, saves mutations, and
 * refreshes session access plus catalog visibility afterwards.
 */
@Injectable()
export class AccessPolicyStore {
    private readonly api = inject(AccessPolicyApi);
    private readonly access = inject(AccessService);
    private readonly auth = inject(AuthService);
    private readonly appCatalog = inject(AppCatalogStore);
    private readonly catalog = inject(WidgetCatalog);

    private readonly loadedState = signal(false, {
        debugName: "accessPolicyStore.loaded",
    });
    private readonly loadingState = signal(false, {
        debugName: "accessPolicyStore.loading",
    });
    private readonly savingState = signal(false, {
        debugName: "accessPolicyStore.saving",
    });
    private readonly errorState = signal<string | null>(null, {
        debugName: "accessPolicyStore.error",
    });
    private readonly revisionState = signal(0, {
        debugName: "accessPolicyStore.revision",
    });
    private readonly policiesState = signal<readonly AccessPolicy[]>([], {
        debugName: "accessPolicyStore.policies",
    });
    private readonly principalsState = signal<AccessPolicyPrincipals>(
        EMPTY_PRINCIPALS,
        { debugName: "accessPolicyStore.principals" },
    );
    private readonly targetsState = signal<AccessPolicyTargets>(EMPTY_TARGETS, {
        debugName: "accessPolicyStore.targetsBase",
    });
    private readonly catalogTargets = computed<AccessPolicyTargets>(
        () => {
            const features: Record<string, readonly WidgetFeatureDefinition[]> =
                {};
            for (const definition of this.catalog.definitions()) {
                if (definition.features?.length) {
                    features[definition.type] = definition.features;
                }
            }
            return { ...this.targetsState(), features };
        },
        { debugName: "accessPolicyStore.targets" },
    );

    readonly loaded = this.loadedState.asReadonly();
    readonly loading = this.loadingState.asReadonly();
    readonly saving = this.savingState.asReadonly();
    readonly error = this.errorState.asReadonly();
    readonly revision = this.revisionState.asReadonly();
    readonly policies = this.policiesState.asReadonly();
    readonly principals = this.principalsState.asReadonly();
    readonly targets = this.catalogTargets;
    private autoLoadRequested = false;

    constructor() {
        effect(
            () => {
                if (!this.access.canManageAccess() || this.autoLoadRequested) {
                    return;
                }
                this.autoLoadRequested = true;
                void this.load();
            },
            { debugName: "accessPolicyStore.autoLoad" },
        );
    }

    policyFor(resource: AccessPolicyResource): AccessPolicy | undefined {
        const id = accessPolicyId(resource);
        return this.policies().find((policy) => policy.id === id);
    }

    async load(): Promise<void> {
        if (this.loadingState()) {
            return;
        }
        this.loadingState.set(true);
        this.errorState.set(null);
        try {
            const payload = await this.api.load();
            this.revisionState.set(payload.revision);
            this.policiesState.set(payload.policies);
            this.principalsState.set(payload.principals);
            this.targetsState.set(payload.targets);
            this.loadedState.set(true);
        } catch (error: unknown) {
            this.errorState.set(
                error instanceof Error
                    ? error.message
                    : "Access policies could not be loaded.",
            );
        } finally {
            this.loadingState.set(false);
        }
    }

    async reload(): Promise<void> {
        this.loadedState.set(false);
        await this.load();
    }

    async savePolicy(policy: AccessPolicy): Promise<boolean> {
        if (this.savingState()) {
            return false;
        }
        this.savingState.set(true);
        this.errorState.set(null);
        try {
            const result = await this.api.save(policy, this.revisionState());
            this.revisionState.set(result.revision);
            if (result.policy) {
                this.applyPolicy(result.policy);
            } else {
                this.policiesState.update((policies) =>
                    policies.filter((item) => item.id !== policy.id),
                );
            }
            await this.refreshContext();
            return true;
        } catch (error: unknown) {
            this.errorState.set(
                error instanceof Error
                    ? error.message
                    : "The access policy could not be saved.",
            );
            return false;
        } finally {
            this.savingState.set(false);
        }
    }

    async removePolicy(policyId: string): Promise<boolean> {
        if (this.savingState()) {
            return false;
        }
        this.savingState.set(true);
        this.errorState.set(null);
        try {
            const result = await this.api.remove(
                policyId,
                this.revisionState(),
            );
            this.revisionState.set(result.revision);
            this.policiesState.update((policies) =>
                policies.filter((policy) => policy.id !== policyId),
            );
            await this.refreshContext();
            return true;
        } catch (error: unknown) {
            this.errorState.set(
                error instanceof Error
                    ? error.message
                    : "The access policy could not be removed.",
            );
            return false;
        } finally {
            this.savingState.set(false);
        }
    }

    private applyPolicy(policy: AccessPolicy | null): void {
        if (!policy) {
            return;
        }
        this.policiesState.update((policies) => {
            const index = policies.findIndex((item) => item.id === policy.id);
            if (index < 0) {
                return [...policies, policy];
            }
            return policies.map((item) =>
                item.id === policy.id ? policy : item,
            );
        });
    }

    private async refreshContext(): Promise<void> {
        await this.auth.refreshSession();
        this.appCatalog.reload();
    }
}
