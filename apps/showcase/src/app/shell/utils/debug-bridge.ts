import { isDevMode } from "@angular/core";
import type { DsDesignSystemService } from "@design-system/ui";
import type { InteropService } from "@interop/interop";
import type { SharedStateService } from "@shared-state/shared-state";
import type { WidgetCatalog } from "../../core/federation/widget-catalog";
import type { ShowcaseHostBridge } from "../../core/host/showcase-host-bridge";
import type { AccessService } from "../../core/state/access.service";
import type { AuthService } from "../../core/state/auth.service";
import type { DesignSystemPreferencesService } from "../../core/state/design-system-preferences.service";
import type { WidgetCollapseStore } from "../../core/state/widget-collapse.store";
import type { WidgetStateStore } from "../../core/state/widget-state.store";
import type { NavigationLockService } from "../../core/state/navigation-lock.service";
import type { NotificationCenterService } from "../../core/state/notification-center.service";
import type { AppCatalogStore } from "../../features/apps/state/app-catalog/app-catalog.store";
import type { UserAppsStore } from "../../features/apps/state/user-apps.store";
import type { WorkbenchStore } from "../../features/workbench/state/workbench/workbench.store";

export interface ShowcaseDebugBridge {
    readonly auth: AuthService;
    readonly access: AccessService;
    readonly appCatalog: AppCatalogStore;
    readonly workbench: WorkbenchStore;
    readonly userApps: UserAppsStore;
    readonly sharedState: SharedStateService;
    readonly channels: InteropService;
    readonly catalog: WidgetCatalog;
    readonly designSystem: DsDesignSystemService;
    readonly preferences: DesignSystemPreferencesService;
    readonly widgetCollapse: WidgetCollapseStore;
    readonly widgetState: WidgetStateStore;
    readonly hostBridge: ShowcaseHostBridge;
    readonly navigationLock: NavigationLockService;
    readonly notifications: NotificationCenterService;
}

const DEBUG_BRIDGE_KEY = "__showcase";

export function installShowcaseDebugBridge(
    bridge: ShowcaseDebugBridge,
): () => void {
    if (!isDevMode()) {
        return () => undefined;
    }
    Reflect.set(globalThis, DEBUG_BRIDGE_KEY, bridge);
    return () => {
        if (Reflect.get(globalThis, DEBUG_BRIDGE_KEY) === bridge) {
            Reflect.deleteProperty(globalThis, DEBUG_BRIDGE_KEY);
        }
    };
}
