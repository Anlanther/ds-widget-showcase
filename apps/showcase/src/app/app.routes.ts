import type { Route } from "@angular/router";
import { authGuard } from "./core/auth/auth.guard";
import { ShowcaseHostBridge } from "./core/host/showcase-host-bridge";
import { AccessPolicyStore } from "./core/state/access-policy.store";
import { authRoutes } from "./features/auth/auth.routes";
import { AppCatalogStore } from "./features/apps/state/app-catalog/app-catalog.store";
import { AppCategoriesStore } from "./features/apps/state/app-categories/app-categories.store";
import { UserAppsStore } from "./features/apps/state/user-apps.store";
import { CompositionsStore } from "./features/compositions/state/compositions.store";
import { WidgetLifecycleStore } from "./features/widget-lifecycle/state/widget-lifecycle.store";
import { AppChannelStore } from "./features/workbench/state/app-channel/app-channel.store";
import { WidgetDialogStore } from "./features/workbench/state/widget-dialog/widget-dialog.store";
import { WorkspaceSelectionStore } from "./features/workbench/state/workspace-selection/workspace-selection.store";
import { WorkspaceSidebarStore } from "./features/workbench/state/workspace-sidebar/workspace-sidebar.store";
import { WorkbenchStore } from "./features/workbench/state/workbench/workbench.store";
import { ShowcaseDebugBridgeService } from "./shell/services/showcase-debug-bridge.service";
import { ShellRouteService } from "./shell/services/shell-route.service";
import { ShellNavigationStore } from "./shell/state/shell-navigation.store";

export const appRoutes: Route[] = [
    ...authRoutes,
    {
        path: "**",
        canMatch: [authGuard],
        providers: [
            WorkbenchStore,
            WorkspaceSidebarStore,
            WorkspaceSelectionStore,
            AppChannelStore,
            WidgetDialogStore,
            AccessPolicyStore,
            AppCatalogStore,
            AppCategoriesStore,
            UserAppsStore,
            CompositionsStore,
            WidgetLifecycleStore,
            ShellNavigationStore,
            ShellRouteService,
            ShowcaseHostBridge,
            ShowcaseDebugBridgeService,
        ],
        loadComponent: () =>
            import("./shell/shell").then((component) => component.AppShell),
    },
];
