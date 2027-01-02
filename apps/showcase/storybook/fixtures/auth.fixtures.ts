import type { OAuthPersona } from "../../src/app/core/backend/oauth.model";

export function createMockOAuthPersona(
    overrides: Partial<OAuthPersona> = {},
): OAuthPersona {
    return {
        id: "ada",
        name: "Ada Lovelace",
        email: "ada@example.test",
        description: "Workspace admin with access to every workspace.",
        groups: ["core-team"],
        ...overrides,
    };
}

export function createMockOAuthPersonas(): readonly OAuthPersona[] {
    return [
        createMockOAuthPersona(),
        createMockOAuthPersona({
            id: "grace",
            name: "Grace Hopper",
            email: "grace@example.test",
            description: "Read-only reviewer for the data governance workspace.",
            groups: ["design-system"],
        }),
    ];
}
