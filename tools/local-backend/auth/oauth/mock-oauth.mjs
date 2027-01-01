import { createHash, randomBytes } from "node:crypto";
import { DateService } from "../../../date-service.mjs";
import { buildEffectiveAccess } from "../access-policy/evaluation.mjs";
import {
    MOCK_PERSONAS,
    capabilitiesForRole,
    findPersona,
    toUserProfile,
} from "./mock-identity.mjs";

const MOCK_CLIENT_ID = "showcase";
const AUTHORIZATION_CODE_TTL_MS = 2 * 60 * 1000;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

function randomUrlSafe(byteLength = 32) {
    return randomBytes(byteLength).toString("base64url");
}

function createCodeChallenge(verifier) {
    return createHash("sha256").update(verifier).digest("base64url");
}

export { MOCK_PERSONAS };

export function createMockOAuth(state) {
    const codes = new Map();

    function authorize(request) {
        if (!isRecord(request)) {
            throw new Error("The authorization request is invalid.");
        }
        if (request.clientId !== MOCK_CLIENT_ID) {
            throw new Error("Unknown OAuth client.");
        }
        if (
            typeof request.redirectUri !== "string" ||
            !request.redirectUri.startsWith("/") ||
            request.redirectUri.startsWith("//")
        ) {
            throw new Error("The redirect URI is not allowed.");
        }
        if (
            !isNonEmptyString(request.state) ||
            !isNonEmptyString(request.codeChallenge)
        ) {
            throw new Error("The authorization request is incomplete.");
        }
        if (!findPersona(request.personaId)) {
            throw new Error("The selected mock persona is unavailable.");
        }
        const code = randomUrlSafe(24);
        codes.set(code, {
            code,
            personaId: request.personaId,
            clientId: request.clientId,
            redirectUri: request.redirectUri,
            state: request.state,
            codeChallenge: request.codeChallenge,
            expiresAt: DateService.nowMillis() + AUTHORIZATION_CODE_TTL_MS,
        });
        return { code };
    }

    function exchangeCode(request) {
        if (!isRecord(request)) {
            throw new Error("The token request is invalid.");
        }
        if (request.clientId !== MOCK_CLIENT_ID) {
            throw new Error("Unknown OAuth client.");
        }
        const record = codes.get(request.code);
        codes.delete(request.code);
        if (!record || record.expiresAt <= DateService.nowMillis()) {
            throw new Error("The authorization code is invalid or expired.");
        }
        if (
            record.clientId !== request.clientId ||
            record.redirectUri !== request.redirectUri
        ) {
            throw new Error("The token exchange did not match the request.");
        }
        if (typeof request.codeVerifier !== "string") {
            throw new Error("The PKCE verifier is missing.");
        }
        if (
            createCodeChallenge(request.codeVerifier) !== record.codeChallenge
        ) {
            throw new Error("The PKCE verifier did not match the challenge.");
        }
        const persona = findPersona(record.personaId);
        if (!persona) {
            throw new Error("The authorized persona no longer exists.");
        }
        const sessionId = randomUrlSafe(32);
        const expiresAt = DateService.nowMillis() + SESSION_TTL_MS;
        state.sessions[sessionId] = {
            accessToken: randomUrlSafe(32),
            personaId: persona.id,
            expiresAt,
        };
        return { sessionId, expiresAt };
    }

    function validateSession(sessionId) {
        if (!isNonEmptyString(sessionId)) {
            return { session: null, changed: false };
        }
        const session = state.sessions[sessionId];
        if (!session) {
            return { session: null, changed: false };
        }
        if (session.expiresAt <= DateService.nowMillis()) {
            delete state.sessions[sessionId];
            return { session: null, changed: true };
        }
        const persona = findPersona(session.personaId);
        if (!persona) {
            delete state.sessions[sessionId];
            return { session: null, changed: true };
        }
        return {
            session: {
                user: toUserProfile(persona),
                role: persona.role,
                groups: [...persona.groups],
                teams: [...(persona.teams ?? [])],
                capabilities: { ...capabilitiesForRole(persona.role) },
                access: buildEffectiveAccess(
                    { role: persona.role, groups: persona.groups },
                    state.accessPolicies,
                ),
                expiresAt: session.expiresAt,
            },
            changed: false,
        };
    }

    function revokeSession(sessionId) {
        if (!isNonEmptyString(sessionId) || !state.sessions[sessionId]) {
            return false;
        }
        delete state.sessions[sessionId];
        return true;
    }

    function readSessionTokens(sessionId) {
        if (!isNonEmptyString(sessionId)) {
            return null;
        }
        const session = state.sessions[sessionId];
        if (!session || session.expiresAt <= DateService.nowMillis()) {
            return null;
        }
        return {
            tokenType: "Bearer",
            sessionToken: sessionId,
            accessToken: session.accessToken,
            expiresAt: session.expiresAt,
            clientId: MOCK_CLIENT_ID,
            userId: session.personaId,
        };
    }

    return {
        personas: MOCK_PERSONAS,
        authorize,
        exchangeCode,
        validateSession,
        revokeSession,
        readSessionTokens,
    };
}
