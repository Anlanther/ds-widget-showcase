import {
    ApplicationConfig,
    provideBrowserGlobalErrorListeners,
} from "@angular/core";
import { provideRouter } from "@angular/router";
import { provideDesignSystem } from "@design-system/ui";
import { appRoutes } from "./app.routes";
import { readStoredColorScheme } from "./color-scheme-preference";

export const appConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        provideDesignSystem({
            colorScheme: readStoredColorScheme(),
            density: "md",
        }),
        provideRouter(appRoutes),
    ],
};
