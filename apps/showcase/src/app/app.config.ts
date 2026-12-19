import { provideHttpClient } from "@angular/common/http";
import {
    ApplicationConfig,
    provideBrowserGlobalErrorListeners,
} from "@angular/core";
import { provideRouter } from "@angular/router";
import { provideDesignSystem } from "@design-system/ui";
import { appRoutes } from "./app.routes";

export const appConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        provideHttpClient(),
        provideDesignSystem(),
        provideRouter(appRoutes),
    ],
};
