import { Service, computed, inject, signal } from "@angular/core";
import { Router } from "@angular/router";
import type { UrlTree } from "@angular/router";
import { DateService } from "@date-service/date-service";
import { InteropService } from "@interop/interop";
import { SharedStateService } from "@shared-state/shared-state";
import { createCodeChallenge, randomUrlSafe } from "../auth/pkce";
import {
    clearPendingOAuthRequest,
    readPendingOAuthRequest,
    sanitizeReturnUrl,
    storePendingOAuthRequest,
} from "../auth/oauth-storage";
import { firstValueFrom } from "rxjs";
import { OAuthApi } from "../backend/oauth-api";
import { DesignSystemPreferencesService } from "./design-system-preferences.service";
import { WidgetCollapseStore } from "./widget-collapse.store";
import { WidgetStateStore } from "./widget-state.store";
import { NavigationLockService } from "./navigation-lock.service";
import { NotificationCenterService } from "./notification-center.service";
import type { AuthSession } from "./auth.model";

const MOCK_CLIENT_ID = "showcase";
const AUTHORIZE_ROUTE = "/auth/authorize";
const CALLBACK_ROUTE = "/auth/callback";
const CALLBACK_REDIRECT_URI = "/auth/callback";

export type AuthStatus =
    "idle" | "validating" | "authenticated" | "anonymous" | "error";

function toErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "Authentication could not be completed.";
}

@Service()
export class AuthService {
    private readonly router = inject(Router);
    private readonly oauth = inject(OAuthApi);
    private readonly preferences = inject(DesignSystemPreferencesService);
    private readonly widgetCollapse = inject(WidgetCollapseStore);
    private readonly widgetState = inject(WidgetStateStore);
    private readonly sharedState = inject(SharedStateService);
    private readonly channels = inject(InteropService);
    private readonly navigationLock = inject(NavigationLockService);
    private readonly notifications = inject(NotificationCenterService);
    private readonly sessionState = signal<AuthSession | null>(null, {
        debugName: "auth.session",
    });
    private readonly statusState = signal<AuthStatus>("idle", {
        debugName: "auth.status",
    });
    private readonly errorState = signal<string | null>(null, {
        debugName: "auth.error",
    });
    private pendingInitialization: Promise<AuthSession | null> | null = null;

    readonly session = this.sessionState.asReadonly();
    readonly status = this.statusState.asReadonly();
    readonly error = this.errorState.asReadonly();
    readonly user = computed(() => this.sessionState()?.user ?? null, {
        debugName: "auth.user",
    });
    readonly groups = computed(() => this.sessionState()?.groups ?? [], {
        debugName: "auth.groups",
    });
    readonly isAuthenticated = computed(() => this.sessionState() !== null, {
        debugName: "auth.isAuthenticated",
    });

    initialize(): Promise<AuthSession | null> {
        const current = this.sessionState();
        if (current) {
            return Promise.resolve(current);
        }
        if (this.pendingInitialization) {
            return this.pendingInitialization;
        }
        this.pendingInitialization = this.loadSession().finally(() => {
            this.pendingInitialization = null;
        });
        return this.pendingInitialization;
    }

    async startAuthorization(returnUrl: string): Promise<UrlTree> {
        const state = randomUrlSafe(24);
        const codeVerifier = randomUrlSafe(48);
        const codeChallenge = await createCodeChallenge(codeVerifier);
        storePendingOAuthRequest({
            state,
            codeVerifier,
            codeChallenge,
            redirectUri: CALLBACK_REDIRECT_URI,
            returnUrl: sanitizeReturnUrl(returnUrl),
            createdAt: DateService.nowMillis(),
        });
        this.errorState.set(null);
        return this.router.createUrlTree([AUTHORIZE_ROUTE], {
            queryParams: {
                client_id: MOCK_CLIENT_ID,
                redirect_uri: CALLBACK_REDIRECT_URI,
                response_type: "code",
                state,
                code_challenge: codeChallenge,
                code_challenge_method: "S256",
            },
        });
    }

    hasPendingAuthorization(): boolean {
        return readPendingOAuthRequest() !== null;
    }

    async authorizeWithPersona(personaId: string): Promise<void> {
        const request = readPendingOAuthRequest();
        if (!request) {
            throw new Error("No sign-in request is in progress.");
        }
        this.statusState.set("validating");
        try {
            const { code } = await this.oauth.authorize({
                personaId,
                clientId: MOCK_CLIENT_ID,
                redirectUri: request.redirectUri,
                state: request.state,
                codeChallenge: request.codeChallenge,
            });
            this.statusState.set("anonymous");
            await this.router.navigate([CALLBACK_ROUTE], {
                queryParams: { code, state: request.state },
            });
        } catch (error: unknown) {
            this.statusState.set("error");
            this.errorState.set(toErrorMessage(error));
            throw error;
        }
    }

    async completeAuthorization(code: string, state: string): Promise<string> {
        const request = readPendingOAuthRequest();
        if (!request) {
            throw new Error("The sign-in request expired. Start again.");
        }
        if (request.state !== state) {
            throw new Error("The sign-in response did not match this request.");
        }
        this.statusState.set("validating");
        try {
            await this.oauth.exchangeCode({
                code,
                clientId: MOCK_CLIENT_ID,
                redirectUri: request.redirectUri,
                codeVerifier: request.codeVerifier,
            });
            clearPendingOAuthRequest();
            const session = await this.oauth.validateSession();
            if (!session) {
                throw new Error("The issued session could not be validated.");
            }
            this.sessionState.set(session);
            this.statusState.set("authenticated");
            this.errorState.set(null);
            await this.preferences.load();
            await firstValueFrom(this.widgetState.load());
            await firstValueFrom(this.widgetCollapse.load());
            return request.returnUrl;
        } catch (error: unknown) {
            this.statusState.set("error");
            this.errorState.set(toErrorMessage(error));
            throw error;
        }
    }

    async refreshSession(): Promise<AuthSession | null> {
        try {
            const session = await this.oauth.validateSession();
            if (session) {
                this.sessionState.set(session);
                this.statusState.set("authenticated");
                this.errorState.set(null);
            }
            return session;
        } catch (error: unknown) {
            this.errorState.set(toErrorMessage(error));
            return null;
        }
    }

    async logout(returnUrl: string): Promise<UrlTree> {
        try {
            await this.oauth.revokeSession();
        } catch {
            // Local sign-out still proceeds when the backend is unavailable.
        }
        clearPendingOAuthRequest();
        this.sessionState.set(null);
        this.statusState.set("anonymous");
        this.errorState.set(null);
        this.sharedState.clearAllWidgetStates();
        this.widgetState.reset();
        this.widgetCollapse.reset();
        this.channels.resetAppChannels();
        this.navigationLock.reset();
        this.notifications.clear();
        this.preferences.reset();
        return this.startAuthorization(returnUrl);
    }

    private async loadSession(): Promise<AuthSession | null> {
        this.statusState.set("validating");
        try {
            const session = await this.oauth.validateSession();
            if (!session) {
                this.sessionState.set(null);
                this.statusState.set("anonymous");
                return null;
            }
            this.sessionState.set(session);
            this.statusState.set("authenticated");
            this.errorState.set(null);
            await this.preferences.load();
            await firstValueFrom(this.widgetState.load());
            await firstValueFrom(this.widgetCollapse.load());
            return session;
        } catch (error: unknown) {
            this.errorState.set(toErrorMessage(error));
            this.statusState.set("error");
            return null;
        }
    }
}
