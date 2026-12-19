import { Route } from "@angular/router";
import { UserAppsStore } from "./features/apps/state/user-apps.store";
import { WorkbenchStore } from "./features/workbench/state/workbench.store";

export const appRoutes: Route[] = [
    {
        path: "",
        pathMatch: "full",
        providers: [WorkbenchStore, UserAppsStore],
        loadComponent: () =>
            import("./shell/shell").then((component) => component.AppShell),
    },
    {
        path: "**",
        redirectTo: "",
    },
];
