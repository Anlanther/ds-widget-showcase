import type { HttpInterceptorFn } from "@angular/common/http";
import { readSessionToken } from "../backend/session-token";
import { getRuntimeConfig, resolveApiUrl } from "./runtime-config";

const SESSION_MODE_HEADER = "X-Showcase-Session-Mode";

export const apiBaseUrlInterceptor: HttpInterceptorFn = (req, next) => {
    if (!req.url.startsWith("/api")) {
        return next(req);
    }
    const config = getRuntimeConfig();
    const url = resolveApiUrl(req.url);
    if (!config.apiBaseUrl) {
        return next(req.clone({ url }));
    }
    const headers: Record<string, string> = {};
    if (config.apiAuthMode === "bearer") {
        headers[SESSION_MODE_HEADER] = "bearer";
        const token = readSessionToken();
        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }
    }
    return next(
        req.clone({
            url,
            withCredentials: config.apiAuthMode === "cookie",
            setHeaders: headers,
        }),
    );
};
