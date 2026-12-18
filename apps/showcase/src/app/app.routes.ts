import { Route } from "@angular/router";
import { WorkbenchStore } from "./features/workbench/state/workbench.store";

export const appRoutes: Route[] = [
    {
        path: "",
        pathMatch: "full",
        providers: [WorkbenchStore],
        loadComponent: () =>
            import("./features/workbench/workbench").then(
                (component) => component.Workbench,
            ),
    },
    {
        path: "**",
        redirectTo: "",
    },
];
