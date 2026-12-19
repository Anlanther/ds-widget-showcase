import { isDevMode } from "@angular/core";
import type { DsDesignSystemService } from "@design-system/ui";
import type {
    SharedStateService,
    WidgetChannelService,
} from "@shared-state/shared-state";
import type { WidgetCatalog } from "../../core/federation/widget-catalog";
import type { AccessService } from "../../core/state/access.service";
import type { AuthService } from "../../core/state/auth.service";
import type { DesignSystemPreferencesService } from "../../core/state/design-system-preferences.service";
import type { UserAppsStore } from "../../features/apps/state/user-apps.store";
import type { WorkbenchStore } from "../../features/workbench/state/workbench/workbench.store";

export interface ShowcaseDebugBridge {
    readonly auth: AuthService;
    readonly access: AccessService;
    readonly workbench: WorkbenchStore;
    readonly userApps: UserAppsStore;
    readonly sharedState: SharedStateService;
    readonly channels: WidgetChannelService;
    readonly catalog: WidgetCatalog;
    readonly designSystem: DsDesignSystemService;
    readonly preferences: DesignSystemPreferencesService;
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
