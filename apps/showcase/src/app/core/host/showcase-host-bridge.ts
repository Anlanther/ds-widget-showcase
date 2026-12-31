import { DestroyRef, Injectable, computed, inject } from "@angular/core";
import { DsSnackbarService } from "@design-system/overlays";
import {
    HostAccessAdminService,
    HostCommandService,
    HostCommandType,
} from "@interop/interop";
import type {
    HostAccessAdminHandler,
    HostAccessPolicy,
    HostAppTarget,
    HostCommand,
    HostCommandHandler,
    HostCommandResult,
    HostNotificationRequest,
    HostNotificationSurface,
    HostNotificationVariant,
} from "@interop/interop";
import { appTabId } from "../state/app-identity";
import { AccessService } from "../state/access.service";
import { AccessPolicyStore } from "../state/access-policy.store";
import type { AccessPolicy } from "../state/access-policy.model";
import { createAppTab } from "../../shell/models/shell-tab.model";
import { ShellNavigationStore } from "../../shell/state/shell-navigation.store";
import { AppCatalogStore } from "../../features/apps/state/app-catalog/app-catalog.store";
import { WidgetDialogStore } from "../../features/workbench/state/widget-dialog/widget-dialog.store";
import {
    NAVIGATION_LOCKED_REASON,
    NavigationLockService,
} from "../state/navigation-lock.service";
import { NotificationCenterService } from "../state/notification-center.service";

const NOTIFICATION_VARIANTS: ReadonlySet<string> = new Set([
    "neutral",
    "info",
    "success",
    "warning",
    "danger",
]);

const NOTIFICATION_SURFACES: ReadonlySet<string> = new Set([
    "bell",
    "snackbar",
    "both",
]);

/**
 * Showcase implementation of the host command handler.
 * Bridges widget commands to shell navigation, the navigation lock, host
 * notifications, and host-owned widget dialogs for any widget that injects
 * HostCommandService.
 */
@Injectable()
export class ShowcaseHostBridge implements HostCommandHandler {
    private readonly destroyRef = inject(DestroyRef);
    private readonly hostCommands = inject(HostCommandService);
    private readonly hostAccess = inject(HostAccessAdminService);
    private readonly accessPolicies = inject(AccessPolicyStore);
    private readonly navigation = inject(ShellNavigationStore);
    private readonly appCatalog = inject(AppCatalogStore);
    private readonly access = inject(AccessService);
    private readonly navigationLock = inject(NavigationLockService);
    private readonly notifications = inject(NotificationCenterService);
    private readonly snackbar = inject(DsSnackbarService);
    private readonly widgetDialogs = inject(WidgetDialogStore);

    readonly apps = computed<readonly HostAppTarget[]>(() => {
        const openTabs = this.navigation.openTabs();
        return this.appCatalog
            .cards()
            .filter((card) => {
                const level = this.access.appDecision(card.id).level;
                return level !== "hidden" && level !== "locked";
            })
            .map((card) => {
                const tabId = appTabId(card.id);
                const openTab = openTabs.find((tab) => tab.id === tabId);
                const workspaces =
                    openTab?.workspaces ?? createAppTab(card).workspaces;
                return {
                    appId: card.id,
                    name: card.name,
                    icon: card.icon,
                    workspaces: workspaces
                        .filter((workspace) => {
                            const level = this.access.workspaceDecision(
                                card.id,
                                workspace.id,
                            ).level;
                            return level !== "hidden" && level !== "locked";
                        })
                        .map((workspace) => ({
                            id: workspace.id,
                            label: workspace.label,
                        })),
                };
            });
    });
    readonly navigationLocked = this.navigationLock.locked;

    constructor() {
        const disconnectCommands = this.hostCommands.connect(this);
        const accessHandler: HostAccessAdminHandler = {
            loaded: this.accessPolicies.loaded,
            loading: this.accessPolicies.loading,
            saving: this.accessPolicies.saving,
            error: this.accessPolicies.error,
            revision: this.accessPolicies.revision,
            policies: this.accessPolicies.policies,
            targets: this.accessPolicies.targets,
            principals: this.accessPolicies.principals,
            savePolicy: (policy: HostAccessPolicy) =>
                this.accessPolicies.savePolicy(policy as AccessPolicy),
            removePolicy: (policyId: string) =>
                this.accessPolicies.removePolicy(policyId),
            reload: () => this.accessPolicies.reload(),
        };
        const disconnectAccess = this.hostAccess.connect(accessHandler);
        this.destroyRef.onDestroy(() => {
            disconnectCommands();
            disconnectAccess();
        });
    }

    execute(command: HostCommand): HostCommandResult {
        switch (command.type) {
            case HostCommandType.AppOpen:
                return this.openApp(command.appId, command.workspaceId);
            case HostCommandType.NavigationSetLocked:
                if (!this.access.isWorkspaceAdmin()) {
                    return {
                        ok: false,
                        reason: "Navigation locking requires the workspace-admin role.",
                    };
                }
                this.navigationLock.setLocked(command.locked);
                return { ok: true };
            case HostCommandType.NotificationShow:
                return this.showNotification(command.notification);
            case HostCommandType.WidgetDialogOpen:
                return this.widgetDialogs.open(command);
        }
    }

    private openApp(appId: string, workspaceId?: string): HostCommandResult {
        if (this.navigationLock.locked()) {
            return { ok: false, reason: NAVIGATION_LOCKED_REASON };
        }
        return this.navigation.openApp(appId, {
            navigate: true,
            workspaceId,
        });
    }

    private showNotification(
        request: HostNotificationRequest,
    ): HostCommandResult {
        const message = request.message.trim();
        if (!message) {
            return { ok: false, reason: "Notification message is required." };
        }
        if (!NOTIFICATION_VARIANTS.has(request.variant)) {
            return {
                ok: false,
                reason: `Unsupported notification variant "${request.variant}".`,
            };
        }
        if (!NOTIFICATION_SURFACES.has(request.surface)) {
            return {
                ok: false,
                reason: `Unsupported notification surface "${request.surface}".`,
            };
        }
        const variant = request.variant as HostNotificationVariant;
        const surface = request.surface as HostNotificationSurface;
        const title = request.title?.trim() || undefined;
        if (surface === "bell" || surface === "both") {
            this.notifications.push({ title, message, variant });
        }
        if (surface === "snackbar" || surface === "both") {
            this.snackbar.show(message, {
                variant,
                duration: 4000,
            });
        }
        return { ok: true };
    }
}
