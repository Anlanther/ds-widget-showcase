import type { Route } from "@angular/router";
import { authGuard } from "./core/auth/auth.guard";
import { authRoutes } from "./features/auth/auth.routes";
import { UserAppsStore } from "./features/apps/state/user-apps.store";
import { AppChannelStore } from "./features/workbench/state/app-channel/app-channel.store";
import { WorkspaceMetadataStore } from "./features/workbench/state/workspace-metadata/workspace-metadata.store";
import { WorkspaceSidebarStore } from "./features/workbench/state/workspace-sidebar/workspace-sidebar.store";
import { WorkbenchStore } from "./features/workbench/state/workbench/workbench.store";

export const appRoutes: Route[] = [
    ...authRoutes,
    {
        path: "**",
        canMatch: [authGuard],
        providers: [
            WorkbenchStore,
            WorkspaceMetadataStore,
            WorkspaceSidebarStore,
            AppChannelStore,
            UserAppsStore,
        ],
        loadComponent: () =>
            import("./shell/shell").then((component) => component.AppShell),
    },
];
