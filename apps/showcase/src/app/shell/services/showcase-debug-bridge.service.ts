import {
    DestroyRef,
    Injectable,
    Injector,
    inject,
    isDevMode,
} from "@angular/core";
import { DsDesignSystemService } from "@design-system/ui";
import { InteropService } from "@interop/interop";
import { SharedStateService } from "@shared-state/shared-state";
import { WidgetCatalog } from "../../core/federation/widget-catalog";
import { ShowcaseHostBridge } from "../../core/host/showcase-host-bridge";
import { AccessService } from "../../core/state/access.service";
import { AuthService } from "../../core/state/auth.service";
import { DesignSystemPreferencesService } from "../../core/state/design-system-preferences.service";
import { NavigationLockService } from "../../core/state/navigation-lock.service";
import { NotificationCenterService } from "../../core/state/notification-center.service";
import { WidgetCollapseStore } from "../../core/state/widget-collapse.store";
import { WidgetStateStore } from "../../core/state/widget-state.store";
import { AppCatalogStore } from "../../features/apps/state/app-catalog/app-catalog.store";
import { UserAppsStore } from "../../features/apps/state/user-apps.store";
import { WidgetDialogStore } from "../../features/workbench/state/widget-dialog/widget-dialog.store";
import { WorkbenchStore } from "../../features/workbench/state/workbench/workbench.store";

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
    readonly widgetDialogs: WidgetDialogStore;
    readonly navigationLock: NavigationLockService;
    readonly notifications: NotificationCenterService;
}

const DEBUG_BRIDGE_KEY = "__showcase";

/**
 * Route-scoped development bridge.
 * Installs the dev-only `globalThis.__showcase` object with lazy service getters
 * and removes it when the shell route is destroyed.
 */
@Injectable()
export class ShowcaseDebugBridgeService {
    private readonly injector = inject(Injector);
    private readonly destroyRef = inject(DestroyRef);

    constructor() {
        if (!isDevMode()) {
            return;
        }
        const injector = this.injector;
        const bridge: ShowcaseDebugBridge = {
            get auth() {
                return injector.get(AuthService);
            },
            get access() {
                return injector.get(AccessService);
            },
            get appCatalog() {
                return injector.get(AppCatalogStore);
            },
            get workbench() {
                return injector.get(WorkbenchStore);
            },
            get userApps() {
                return injector.get(UserAppsStore);
            },
            get sharedState() {
                return injector.get(SharedStateService);
            },
            get channels() {
                return injector.get(InteropService);
            },
            get catalog() {
                return injector.get(WidgetCatalog);
            },
            get designSystem() {
                return injector.get(DsDesignSystemService);
            },
            get preferences() {
                return injector.get(DesignSystemPreferencesService);
            },
            get widgetCollapse() {
                return injector.get(WidgetCollapseStore);
            },
            get widgetState() {
                return injector.get(WidgetStateStore);
            },
            get hostBridge() {
                return injector.get(ShowcaseHostBridge);
            },
            get widgetDialogs() {
                return injector.get(WidgetDialogStore);
            },
            get navigationLock() {
                return injector.get(NavigationLockService);
            },
            get notifications() {
                return injector.get(NotificationCenterService);
            },
        };
        Reflect.set(globalThis, DEBUG_BRIDGE_KEY, bridge);
        this.destroyRef.onDestroy(() => {
            if (Reflect.get(globalThis, DEBUG_BRIDGE_KEY) === bridge) {
                Reflect.deleteProperty(globalThis, DEBUG_BRIDGE_KEY);
            }
        });
    }
}
