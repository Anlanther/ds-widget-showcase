import { Route } from "@angular/router";

export const appRoutes: Route[] = [
    {
        path: "",
        pathMatch: "full",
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
