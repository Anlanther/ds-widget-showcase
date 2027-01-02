import type { Provider } from "@angular/core";
import { provideRouter, withDisabledInitialNavigation } from "@angular/router";

export function routerStoryProviders(): Provider[] {
    return [
        provideRouter(
            [{ path: "**", children: [] }],
            withDisabledInitialNavigation(),
        ),
    ];
}
