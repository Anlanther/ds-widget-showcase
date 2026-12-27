import { DestroyRef, Injectable, computed, inject } from "@angular/core";
import { DsSnackbarService } from "@design-system/overlays";
import { HostCommandService, HostCommandType } from "@interop/interop";
import type {
    HostAppTarget,
    HostCommand,
    HostCommandHandler,
    HostCommandResult,
    HostNotificationRequest,
    HostNotificationSurface,
    HostNotificationVariant,
} from "@interop/interop";
import { appTabId } from "../state/app-identity";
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
    private readonly navigation = inject(ShellNavigationStore);
    private readonly appCatalog = inject(AppCatalogStore);
    private readonly navigationLock = inject(NavigationLockService);
    private readonly notifications = inject(NotificationCenterService);
    private readonly snackbar = inject(DsSnackbarService);
    private readonly widgetDialogs = inject(WidgetDialogStore);

    readonly apps = computed<readonly HostAppTarget[]>(() => {
        const openTabs = this.navigation.openTabs();
        return this.appCatalog.cards().map((card) => {
            const tabId = appTabId(card.id);
            const openTab = openTabs.find((tab) => tab.id === tabId);
            const workspaces =
                openTab?.workspaces ?? createAppTab(card).workspaces;
            return {
                appId: card.id,
                name: card.name,
                icon: card.icon,
                workspaces: workspaces.map((workspace) => ({
                    id: workspace.id,
                    label: workspace.label,
                })),
            };
        });
    });
    readonly navigationLocked = this.navigationLock.locked;

    constructor() {
        const disconnect = this.hostCommands.connect(this);
        this.destroyRef.onDestroy(disconnect);
    }

    execute(command: HostCommand): HostCommandResult {
        switch (command.type) {
            case HostCommandType.AppOpen:
                return this.openApp(command.appId, command.workspaceId);
            case HostCommandType.NavigationSetLocked:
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
