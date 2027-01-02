import { computed, signal } from "@angular/core";
import type { Provider } from "@angular/core";
import { fn } from "storybook/test";
import { OAuthApi } from "../../src/app/core/backend/oauth-api";
import type {
    OAuthPersona,
    OAuthTokenDetails,
} from "../../src/app/core/backend/oauth.model";
import type { AuthSession } from "../../src/app/core/state/auth.model";
import {
    AuthService,
    type AuthStatus,
} from "../../src/app/core/state/auth.service";
import { createMockAuthSession, createMockOAuthPersonas } from "../fixtures";

export interface AuthServiceStubOptions {
    readonly session?: AuthSession | null;
    readonly status?: AuthStatus;
    readonly error?: string | null;
    readonly pendingAuthorization?: boolean;
    readonly completeResult?: string;
    readonly completeError?: string;
    readonly completePending?: boolean;
    readonly authorizeError?: string;
}

export function createAuthServiceStub(
    options: AuthServiceStubOptions = {},
): AuthService {
    const sessionState = signal<AuthSession | null>(
        options.session === undefined
            ? createMockAuthSession()
            : options.session,
    );
    const statusState = signal<AuthStatus>(
        options.status ?? (sessionState() ? "authenticated" : "anonymous"),
    );
    const errorState = signal<string | null>(options.error ?? null);
    const logout = fn(async (_returnUrl: string): Promise<string> => {
        sessionState.set(null);
        statusState.set("anonymous");
        return "/auth/authorize";
    }).mockName("authService.logout");
    const completeAuthorization = fn(
        async (_code: string, _state: string): Promise<string> => {
            if (options.completePending) {
                return new Promise<string>(() => undefined);
            }
            if (options.completeError) {
                throw new Error(options.completeError);
            }
            return options.completeResult ?? "/";
        },
    ).mockName("authService.completeAuthorization");
    const authorizeWithPersona = fn(
        async (_personaId: string): Promise<void> => {
            if (options.authorizeError) {
                throw new Error(options.authorizeError);
            }
        },
    ).mockName("authService.authorizeWithPersona");
    return {
        session: sessionState.asReadonly(),
        status: statusState.asReadonly(),
        error: errorState.asReadonly(),
        user: computed(() => sessionState()?.user ?? null),
        groups: computed(() => sessionState()?.groups ?? []),
        isAuthenticated: computed(() => sessionState() !== null),
        initialize: fn(async () => sessionState()).mockName(
            "authService.initialize",
        ),
        hasPendingAuthorization: () => options.pendingAuthorization ?? true,
        logout,
        completeAuthorization,
        authorizeWithPersona,
    } as unknown as AuthService;
}

export interface OAuthApiStubOptions {
    readonly personas?: readonly OAuthPersona[];
    readonly personasPending?: boolean;
    readonly personasError?: string;
    readonly adminTokens?: OAuthTokenDetails | null;
}

export function createOAuthApiStub(
    options: OAuthApiStubOptions = {},
): OAuthApi {
    const personas = options.personas ?? createMockOAuthPersonas();
    const listPersonas = fn(async (): Promise<readonly OAuthPersona[]> => {
        if (options.personasPending) {
            return new Promise<readonly OAuthPersona[]>(() => undefined);
        }
        if (options.personasError) {
            throw new Error(options.personasError);
        }
        return personas;
    }).mockName("oauthApi.listPersonas");
    return {
        listPersonas,
        readAdminTokens: fn(async () => options.adminTokens ?? null).mockName(
            "oauthApi.readAdminTokens",
        ),
        authorize: fn(async () => ({ code: "demo-code" })).mockName(
            "oauthApi.authorize",
        ),
        exchangeCode: fn(async () => ({ expiresAt: 1798761600000 })).mockName(
            "oauthApi.exchangeCode",
        ),
        validateSession: fn(async () => null).mockName(
            "oauthApi.validateSession",
        ),
        revokeSession: fn(async () => undefined).mockName(
            "oauthApi.revokeSession",
        ),
        revokeAllSessions: fn(async () => undefined).mockName(
            "oauthApi.revokeAllSessions",
        ),
    } as unknown as OAuthApi;
}

export function authServiceStoryProviders(
    options: AuthServiceStubOptions = {},
): Provider[] {
    return [
        {
            provide: AuthService,
            useValue: createAuthServiceStub(options),
        },
    ];
}

export function oauthApiStoryProviders(
    options: OAuthApiStubOptions = {},
): Provider[] {
    return [
        {
            provide: OAuthApi,
            useValue: createOAuthApiStub(options),
        },
    ];
}

export function authStoryProviders(
    options: {
        readonly auth?: AuthServiceStubOptions;
        readonly oauth?: OAuthApiStubOptions;
    } = {},
): Provider[] {
    return [
        ...authServiceStoryProviders(options.auth ?? {}),
        ...oauthApiStoryProviders(options.oauth ?? {}),
    ];
}
