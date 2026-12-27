import { Component, inject } from "@angular/core";
import { DsTabBar } from "@design-system/navigation";
import { DsSnackbarService } from "@design-system/overlays";
import { DsIcon, DsIconButton } from "@design-system/ui";
import { ShowcaseHostBridge } from "../core/host/showcase-host-bridge";
import {
    NAVIGATION_LOCKED_REASON,
    NavigationLockService,
} from "../core/state/navigation-lock.service";
import type { AppCardItem } from "../features/apps/models/app-card.model";
import type { AppsView } from "../features/apps/models/apps-view.model";
import { AppsPage } from "../features/apps/apps-page";
import { CompositionsPage } from "../features/compositions/compositions-page";
import { WidgetDialogHost } from "../features/workbench/components/widget-dialog/widget-dialog-host";
import { WidgetLifecyclePage } from "../features/widget-lifecycle/widget-lifecycle-page";
import { NotificationCenter } from "./components/notification-center/notification-center";
import { ShellAppTab } from "./components/shell-app-tab/shell-app-tab";
import { ShellTabs } from "./components/shell-tabs/shell-tabs";
import { ShellUserMenu } from "./components/shell-user-menu/shell-user-menu";
import { ShowcaseDebugBridgeService } from "./services/showcase-debug-bridge.service";
import {
    ShellNavigationStore,
    type ShellNavigationResult,
} from "./state/shell-navigation.store";

@Component({
    selector: "app-shell",
    imports: [
        DsTabBar,
        DsIcon,
        DsIconButton,
        AppsPage,
        CompositionsPage,
        WidgetLifecyclePage,
        WidgetDialogHost,
        NotificationCenter,
        ShellAppTab,
        ShellTabs,
        ShellUserMenu,
    ],
    templateUrl: "./shell.html",
    styleUrl: "./shell.scss",
})
export class AppShell {
    private readonly navigation = inject(ShellNavigationStore);
    private readonly navigationLock = inject(NavigationLockService);
    private readonly snackbar = inject(DsSnackbarService);

    protected readonly openTabs = this.navigation.openTabs;
    protected readonly activeTabId = this.navigation.activeTabId;
    protected readonly activeTab = this.navigation.activeTab;
    protected readonly activeFixedTab = this.navigation.activeFixedTab;
    protected readonly isWorkspaceAdmin = this.navigation.isWorkspaceAdmin;
    protected readonly appsView = this.navigation.appsView;
    protected readonly navigationLocked = this.navigationLock.locked;

    constructor() {
        // Route-scoped services with constructor side effects.
        inject(ShowcaseHostBridge);
        inject(ShowcaseDebugBridgeService);
    }

    protected onTabChange(tabId: string | null): void {
        if (!tabId) {
            return;
        }
        this.applyNavigationResult(this.navigation.selectTab(tabId));
    }

    protected onTabClose(tabId: string): void {
        this.applyNavigationResult(this.navigation.closeTab(tabId));
    }

    protected onAppsViewChange(view: AppsView): void {
        this.applyNavigationResult(this.navigation.selectAppsView(view));
    }

    protected onOpenApp(card: AppCardItem): void {
        this.applyNavigationResult(
            this.navigation.openApp(card.id, { navigate: true }),
        );
    }

    protected showFeedback(message: string): void {
        this.snackbar.show(message);
    }

    private applyNavigationResult(result: ShellNavigationResult): void {
        if (!result.ok) {
            this.handleNavigationFailure(result.reason);
        }
    }

    private handleNavigationFailure(reason: string): void {
        if (
            this.navigationLock.locked() ||
            reason === NAVIGATION_LOCKED_REASON
        ) {
            this.navigationLock.showBlockedFeedback();
        }
    }
}
