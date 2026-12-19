import { createHash, randomBytes } from "node:crypto";

const MOCK_CLIENT_ID = "showcase";
const AUTHORIZATION_CODE_TTL_MS = 2 * 60 * 1000;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

const WORKSPACE_ROLE_CAPABILITIES = {
    "workspace-admin": {
        manageWidgets: true,
        editWorkspaceMetadata: true,
    },
    "workspace-member": {
        manageWidgets: false,
        editWorkspaceMetadata: false,
    },
    "workspace-viewer": {
        manageWidgets: false,
        editWorkspaceMetadata: false,
    },
};

export const MOCK_PERSONAS = [
    {
        id: "admin",
        name: "Avery Admin",
        email: "avery.admin@showcase.test",
        description:
            "Full showcase access through the workspace-admin role and design-system groups.",
        groups: ["showcase-admins", "design-system", "analytics"],
        role: "workspace-admin",
    },
    {
        id: "analyst",
        name: "Morgan Analyst",
        email: "morgan.analyst@showcase.test",
        description:
            "Analytics member with locked and hidden apps, workspaces, and widgets.",
        groups: ["showcase-members", "analytics"],
        role: "workspace-member",
    },
    {
        id: "viewer",
        name: "Riley Viewer",
        email: "riley.viewer@showcase.test",
        description:
            "Restricted viewer with the most locks and hidden resources.",
        groups: ["showcase-viewers"],
        role: "workspace-viewer",
    },
];

const MOCK_APP_ACCESS_RULES = {
    "catalog:surfaces": {
        hiddenFor: ["showcase-members", "showcase-viewers"],
        reason: "Surface Lab is hidden for your groups.",
    },
    "catalog:controls": {
        lockedFor: ["showcase-members", "showcase-viewers"],
        reason: "Form controls requires the design-system group.",
    },
    "catalog:tokens": {
        lockedFor: ["showcase-viewers"],
        reason: "Token preview requires the design-system group.",
    },
    "seed:team": {
        lockedFor: ["showcase-viewers"],
        reason: "Team workspaces require the showcase-members group.",
    },
};

const MOCK_WORKSPACE_ACCESS_RULES = {
    foundations: {
        hiddenFor: ["showcase-viewers"],
        lockedFor: ["showcase-members"],
        reason: "Foundations is restricted to the design-system group.",
    },
    roles: {
        hiddenFor: ["showcase-members", "showcase-viewers"],
        reason: "Roles is hidden for your groups.",
    },
    analytics: {
        lockedFor: ["showcase-viewers"],
        reason: "Analytics requires the analytics group.",
    },
};

const MOCK_WIDGET_ACCESS_RULES = {
    studio: {
        goals: {
            lockedFor: ["showcase-members", "showcase-viewers"],
            reason: "Goals is locked for your groups.",
        },
        activity: {
            hiddenFor: ["showcase-members", "showcase-viewers"],
            reason: "Activity is hidden for your groups.",
        },
    },
    analytics: {
        controls: {
            lockedFor: ["showcase-members", "showcase-viewers"],
            reason: "Form controls requires the design-system group.",
        },
    },
    atlas: {
        metrics: {
            lockedFor: ["showcase-viewers"],
            reason: "Metrics is locked for viewers.",
        },
    },
};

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

function evaluateRule(rule, groups) {
    if (!rule) {
        return { level: "visible" };
    }
    if (rule.hiddenFor?.some((group) => groups.includes(group))) {
        return { level: "hidden", reason: rule.reason };
    }
    if (rule.lockedFor?.some((group) => groups.includes(group))) {
        return { level: "locked", reason: rule.reason };
    }
    return { level: "visible" };
}

function restrictedDecisions(rules, groups) {
    const decisions = {};
    for (const [id, rule] of Object.entries(rules)) {
        const decision = evaluateRule(rule, groups);
        if (decision.level !== "visible") {
            decisions[id] = decision;
        }
    }
    return decisions;
}

function buildEffectiveAccess(groups) {
    const widgets = {};
    for (const [workspaceId, rules] of Object.entries(
        MOCK_WIDGET_ACCESS_RULES,
    )) {
        const decisions = restrictedDecisions(rules, groups);
        if (Object.keys(decisions).length > 0) {
            widgets[workspaceId] = decisions;
        }
    }
    return {
        apps: restrictedDecisions(MOCK_APP_ACCESS_RULES, groups),
        workspaces: restrictedDecisions(MOCK_WORKSPACE_ACCESS_RULES, groups),
        widgets,
    };
}

function findPersona(personaId) {
    return MOCK_PERSONAS.find((persona) => persona.id === personaId);
}

function toUserProfile(persona) {
    return {
        id: persona.id,
        name: persona.name,
        email: persona.email,
    };
}

function capabilitiesForRole(role) {
    return (
        WORKSPACE_ROLE_CAPABILITIES[role] ??
        WORKSPACE_ROLE_CAPABILITIES["workspace-viewer"]
    );
}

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
            expiresAt: Date.now() + AUTHORIZATION_CODE_TTL_MS,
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
        if (!record || record.expiresAt <= Date.now()) {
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
        const expiresAt = Date.now() + SESSION_TTL_MS;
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
        if (session.expiresAt <= Date.now()) {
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
                capabilities: { ...capabilitiesForRole(persona.role) },
                access: buildEffectiveAccess(persona.groups),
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

    return {
        personas: MOCK_PERSONAS,
        authorize,
        exchangeCode,
        validateSession,
        revokeSession,
    };
}
