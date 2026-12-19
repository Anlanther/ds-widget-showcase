import type { Routes } from "@angular/router";

export const authRoutes: Routes = [
    {
        path: "auth/authorize",
        title: "Sign in to Showcase",
        loadComponent: () =>
            import("./authorize-page").then(
                (component) => component.AuthorizePage,
            ),
    },
    {
        path: "auth/callback",
        title: "Completing sign in",
        loadComponent: () =>
            import("./auth-callback-page").then(
                (component) => component.AuthCallbackPage,
            ),
    },
];
