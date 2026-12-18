import {
    ApplicationConfig,
    provideBrowserGlobalErrorListeners,
} from "@angular/core";
import { provideRouter } from "@angular/router";
import { provideDesignSystem } from "@design-system/ui";
import { appRoutes } from "./app.routes";
import { readStoredDesignSystemPreferences } from "./core/state/design-system-preferences";

const designSystemPreferences = readStoredDesignSystemPreferences();

export const appConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        provideDesignSystem({
            theme: designSystemPreferences.theme,
            colorScheme: designSystemPreferences.colorScheme,
            density: designSystemPreferences.density ?? "md",
        }),
        provideRouter(appRoutes),
    ],
};
