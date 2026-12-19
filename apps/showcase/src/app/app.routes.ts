import type { Route } from "@angular/router";
import { authGuard } from "./core/auth/auth.guard";
import { authRoutes } from "./features/auth/auth.routes";
import { UserAppsStore } from "./features/apps/state/user-apps.store";
import { WorkbenchStore } from "./features/workbench/state/workbench.store";

export const appRoutes: Route[] = [
    ...authRoutes,
    {
        path: "**",
        canMatch: [authGuard],
        providers: [WorkbenchStore, UserAppsStore],
        loadComponent: () =>
            import("./shell/shell").then((component) => component.AppShell),
    },
];
