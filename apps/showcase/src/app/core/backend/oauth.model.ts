export interface OAuthPersona {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly description: string;
    readonly groups: readonly string[];
}

export interface OAuthAuthorizationRequest {
    readonly personaId: string;
    readonly clientId: string;
    readonly redirectUri: string;
    readonly state: string;
    readonly codeChallenge: string;
}

export interface OAuthTokenExchangeRequest {
    readonly code: string;
    readonly clientId: string;
    readonly redirectUri: string;
    readonly codeVerifier: string;
}

export interface OAuthSessionResult {
    readonly expiresAt: number;
    readonly sessionToken?: string;
}

export interface OAuthTokenDetails {
    readonly tokenType: string;
    readonly sessionToken: string;
    readonly accessToken: string;
    readonly expiresAt: number;
    readonly clientId: string;
    readonly userId: string;
}
