const CAPABILITY_DEFAULTS = Object.freeze({
    manageWidgets: false,
    manageWorkspaces: false,
    manageApps: false,
    manageAccess: false,
    switchAppChannel: false,
});

const ADMIN_CAPABILITIES = Object.freeze({
    ...CAPABILITY_DEFAULTS,
    manageWidgets: true,
    manageWorkspaces: true,
    manageApps: true,
    manageAccess: true,
    switchAppChannel: true,
});

export const WORKSPACE_ROLE_CAPABILITIES = Object.freeze({
    "workspace-admin": ADMIN_CAPABILITIES,
});

export const WORKSPACE_ROLES = Object.freeze(
    Object.keys(WORKSPACE_ROLE_CAPABILITIES),
);

export const MOCK_PERSONAS = Object.freeze([
    Object.freeze({
        id: "admin",
        name: "Avery Admin",
        email: "avery.admin@showcase.test",
        description:
            "Full access to every app, workspace, and widget through the workspace-admin role.",
        groups: Object.freeze(["showcase-admins"]),
        teams: Object.freeze(["team-core"]),
        role: "workspace-admin",
    }),
]);

export function findPersona(personaId) {
    return MOCK_PERSONAS.find((persona) => persona.id === personaId);
}

export function toUserProfile(persona) {
    return {
        id: persona.id,
        name: persona.name,
        email: persona.email,
    };
}

export function capabilitiesForRole(role) {
    return {
        ...(WORKSPACE_ROLE_CAPABILITIES[role] ?? CAPABILITY_DEFAULTS),
    };
}
