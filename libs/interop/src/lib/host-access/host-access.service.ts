import { Service, computed, signal } from "@angular/core";
import type {
    HostAccessAdminHandler,
    HostAccessPolicy,
    HostAccessPrincipals,
    HostAccessTargets,
} from "./host-access.model";

const EMPTY_TARGETS: HostAccessTargets = { apps: [], widgetTypes: [] };
const EMPTY_PRINCIPALS: HostAccessPrincipals = { roles: [], groups: [] };

/**
 * Shared bridge for admin access-policy editing from widgets.
 * The host owns the backend policy store; widgets edit persisted policies
 * through typed intents without importing host feature code.
 */
@Service()
export class HostAccessAdminService {
    private readonly handlerState = signal<HostAccessAdminHandler | null>(null, {
        debugName: "hostAccessAdmin.handler",
    });

    readonly connected = computed(() => this.handlerState() !== null, {
        debugName: "hostAccessAdmin.connected",
    });
    readonly loaded = computed(
        () => this.handlerState()?.loaded() ?? false,
        { debugName: "hostAccessAdmin.loaded" },
    );
    readonly loading = computed(
        () => this.handlerState()?.loading() ?? false,
        { debugName: "hostAccessAdmin.loading" },
    );
    readonly saving = computed(
        () => this.handlerState()?.saving() ?? false,
        { debugName: "hostAccessAdmin.saving" },
    );
    readonly error = computed(
        () => this.handlerState()?.error() ?? null,
        { debugName: "hostAccessAdmin.error" },
    );
    readonly revision = computed(
        () => this.handlerState()?.revision() ?? 0,
        { debugName: "hostAccessAdmin.revision" },
    );
    readonly policies = computed<readonly HostAccessPolicy[]>(
        () => this.handlerState()?.policies() ?? [],
        { debugName: "hostAccessAdmin.policies" },
    );
    readonly targets = computed<HostAccessTargets>(
        () => this.handlerState()?.targets() ?? EMPTY_TARGETS,
        { debugName: "hostAccessAdmin.targets" },
    );
    readonly principals = computed<HostAccessPrincipals>(
        () => this.handlerState()?.principals() ?? EMPTY_PRINCIPALS,
        { debugName: "hostAccessAdmin.principals" },
    );

    connect(handler: HostAccessAdminHandler): () => void {
        this.handlerState.set(handler);
        return () => {
            if (this.handlerState() === handler) {
                this.handlerState.set(null);
            }
        };
    }

    async savePolicy(policy: HostAccessPolicy): Promise<boolean> {
        const handler = this.handlerState();
        if (!handler) {
            return false;
        }
        try {
            return await handler.savePolicy(policy);
        } catch {
            return false;
        }
    }

    async removePolicy(policyId: string): Promise<boolean> {
        const handler = this.handlerState();
        if (!handler) {
            return false;
        }
        try {
            return await handler.removePolicy(policyId);
        } catch {
            return false;
        }
    }

    async reload(): Promise<void> {
        const handler = this.handlerState();
        if (!handler) {
            return;
        }
        try {
            await handler.reload();
        } catch {
            // Errors are surfaced through the handler's reactive error signal.
        }
    }
}
