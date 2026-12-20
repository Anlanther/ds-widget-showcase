import { provideHttpClient, withInterceptors } from "@angular/common/http";
import {
    ApplicationConfig,
    provideBrowserGlobalErrorListeners,
} from "@angular/core";
import { provideRouter, withHashLocation } from "@angular/router";
import { provideDesignSystem } from "@design-system/ui";
import { appRoutes } from "./app.routes";
import { apiBaseUrlInterceptor } from "./core/config/api-base-url.interceptor";
import { getRuntimeConfig } from "./core/config/runtime-config";

export const appConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        provideHttpClient(withInterceptors([apiBaseUrlInterceptor])),
        provideDesignSystem(),
        provideRouter(
            appRoutes,
            ...(getRuntimeConfig().useHashRouting ? [withHashLocation()] : []),
        ),
    ],
};
