import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Service, inject } from "@angular/core";
import type { Observable } from "rxjs";
import { firstValueFrom } from "rxjs";
import type { WidgetFeatureAccess } from "@shared-state/shared-state";
import { isUserRole } from "../state/access.model";
import type {
    AccessDecision,
    EffectiveAccess,
    WorkspaceCapabilities,
} from "../state/access.model";
import type { AuthSession, UserProfile } from "../state/auth.model";
import { getRuntimeConfig } from "../config/runtime-config";
import { clearSessionToken, writeSessionToken } from "./session-token";
import type {
    OAuthAuthorizationRequest,
    OAuthPersona,
    OAuthSessionResult,
    OAuthTokenDetails,
    OAuthTokenExchangeRequest,
} from "./oauth.model";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is readonly string[] {
    return Array.isArray(value) && value.every(isNonEmptyString);
}

function isOAuthPersona(value: unknown): value is OAuthPersona {
    return (
        isRecord(value) &&
        isNonEmptyString(value["id"]) &&
        isNonEmptyString(value["name"]) &&
        isNonEmptyString(value["email"]) &&
        isNonEmptyString(value["description"]) &&
        isStringArray(value["groups"])
    );
}

function parsePersonas(value: unknown): readonly OAuthPersona[] {
    if (!Array.isArray(value) || !value.every(isOAuthPersona)) {
        throw new Error("The mock identities response was invalid.");
    }
    return value;
}

function isOAuthTokenDetails(value: unknown): value is OAuthTokenDetails {
    return (
        isRecord(value) &&
        isNonEmptyString(value["tokenType"]) &&
        isNonEmptyString(value["sessionToken"]) &&
        isNonEmptyString(value["accessToken"]) &&
        typeof value["expiresAt"] === "number" &&
        Number.isFinite(value["expiresAt"]) &&
        isNonEmptyString(value["clientId"]) &&
        isNonEmptyString(value["userId"])
    );
}

function isUserProfile(value: unknown): value is UserProfile {
    return (
        isRecord(value) &&
        isNonEmptyString(value["id"]) &&
        isNonEmptyString(value["name"]) &&
        isNonEmptyString(value["email"])
    );
}

function isAccessDecision(value: unknown): value is AccessDecision {
    if (!isRecord(value)) {
        return false;
    }
    const level = value["level"];
    return (
        (level === "visible" ||
            level === "readOnly" ||
            level === "locked" ||
            level === "hidden") &&
        (value["reason"] === undefined || typeof value["reason"] === "string")
    );
}

function isDecisionRecord(
    value: unknown,
): value is Readonly<Record<string, AccessDecision>> {
    return isRecord(value) && Object.values(value).every(isAccessDecision);
}

function isWidgetFeatureAccess(value: unknown): value is WidgetFeatureAccess {
    return (
        isRecord(value) &&
        typeof value["enabled"] === "boolean" &&
        typeof value["read"] === "boolean" &&
        typeof value["create"] === "boolean" &&
        typeof value["update"] === "boolean" &&
        typeof value["delete"] === "boolean"
    );
}

function isFeatureAccessRecord(
    value: unknown,
): value is Readonly<Record<string, WidgetFeatureAccess>> {
    return isRecord(value) && Object.values(value).every(isWidgetFeatureAccess);
}

function isWidgetFeatureRecord(
    value: unknown,
): value is Readonly<
    Record<string, Readonly<Record<string, WidgetFeatureAccess>>>
> {
    return isRecord(value) && Object.values(value).every(isFeatureAccessRecord);
}

function isScopedFeatureRecord(
    value: unknown,
): value is Readonly<
    Record<
        string,
        Readonly<Record<string, Readonly<Record<string, WidgetFeatureAccess>>>>
    >
> {
    return isRecord(value) && Object.values(value).every(isWidgetFeatureRecord);
}

function isEffectiveAccess(value: unknown): value is EffectiveAccess {
    if (!isRecord(value)) {
        return false;
    }
    const widgets = value["widgets"];
    return (
        isDecisionRecord(value["apps"]) &&
        isDecisionRecord(value["workspaces"]) &&
        isRecord(widgets) &&
        Object.values(widgets).every(isDecisionRecord) &&
        isDecisionRecord(value["globalWidgets"]) &&
        isScopedFeatureRecord(value["widgetFeatures"]) &&
        isWidgetFeatureRecord(value["globalWidgetFeatures"])
    );
}

function isWorkspaceCapabilities(
    value: unknown,
): value is WorkspaceCapabilities {
    return (
        isRecord(value) &&
        typeof value["manageWidgets"] === "boolean" &&
        typeof value["manageWorkspaces"] === "boolean" &&
        typeof value["manageApps"] === "boolean" &&
        typeof value["manageAccess"] === "boolean" &&
        typeof value["switchAppChannel"] === "boolean"
    );
}

function isAuthSession(value: unknown): value is AuthSession {
    return (
        isRecord(value) &&
        isUserProfile(value["user"]) &&
        isUserRole(value["role"]) &&
        isStringArray(value["groups"]) &&
        isStringArray(value["teams"]) &&
        isWorkspaceCapabilities(value["capabilities"]) &&
        isEffectiveAccess(value["access"]) &&
        typeof value["expiresAt"] === "number" &&
        Number.isFinite(value["expiresAt"])
    );
}

function toRequestError(error: unknown): Error {
    if (error instanceof HttpErrorResponse) {
        const payload: unknown = error.error;
        if (isRecord(payload) && typeof payload["error"] === "string") {
            return new Error(payload["error"]);
        }
        return new Error(`Request failed with status ${error.status}.`);
    }
    return error instanceof Error ? error : new Error("Request failed.");
}

async function unwrap<T>(source: Observable<T>): Promise<T> {
    try {
        return await firstValueFrom(source);
    } catch (error: unknown) {
        throw toRequestError(error);
    }
}

/**
 * HTTP client for the local mock OAuth and session backend.
 * The session cookie is HttpOnly and managed by the backend.
 */
@Service()
export class OAuthApi {
    private readonly http = inject(HttpClient);

    async listPersonas(): Promise<readonly OAuthPersona[]> {
        const response = await unwrap(
            this.http.get<unknown>("/api/oauth/personas"),
        );
        return parsePersonas(response);
    }

    async authorize(
        request: OAuthAuthorizationRequest,
    ): Promise<{ readonly code: string }> {
        const response = await unwrap(
            this.http.post<unknown>("/api/oauth/authorize", request),
        );
        if (!isRecord(response) || !isNonEmptyString(response["code"])) {
            throw new Error("The authorization response was invalid.");
        }
        return { code: response["code"] };
    }

    async exchangeCode(
        request: OAuthTokenExchangeRequest,
    ): Promise<OAuthSessionResult> {
        const response = await unwrap(
            this.http.post<unknown>("/api/oauth/token", request),
        );
        if (
            !isRecord(response) ||
            typeof response["expiresAt"] !== "number" ||
            !Number.isFinite(response["expiresAt"])
        ) {
            throw new Error("The token response was invalid.");
        }
        const sessionToken =
            typeof response["sessionToken"] === "string"
                ? response["sessionToken"]
                : undefined;
        if (getRuntimeConfig().apiAuthMode === "bearer") {
            writeSessionToken(sessionToken);
        }
        return { expiresAt: response["expiresAt"], sessionToken };
    }

    async validateSession(): Promise<AuthSession | null> {
        let response: unknown;
        try {
            response = await firstValueFrom(
                this.http.get<unknown>("/api/oauth/session"),
            );
        } catch (error: unknown) {
            if (error instanceof HttpErrorResponse && error.status === 401) {
                clearSessionToken();
                return null;
            }
            throw toRequestError(error);
        }
        if (!isAuthSession(response)) {
            throw new Error("The session response was invalid.");
        }
        return response;
    }

    async revokeSession(): Promise<void> {
        try {
            await unwrap(this.http.post<unknown>("/api/oauth/revoke", {}));
        } finally {
            clearSessionToken();
        }
    }

    async readAdminTokens(): Promise<OAuthTokenDetails | null> {
        try {
            const response = await firstValueFrom(
                this.http.get<unknown>("/api/admin/oauth/tokens"),
            );
            if (!isOAuthTokenDetails(response)) {
                throw new Error("The OAuth token response was invalid.");
            }
            return response;
        } catch (error: unknown) {
            if (
                error instanceof HttpErrorResponse &&
                (error.status === 403 || error.status === 404)
            ) {
                return null;
            }
            throw toRequestError(error);
        }
    }
}
