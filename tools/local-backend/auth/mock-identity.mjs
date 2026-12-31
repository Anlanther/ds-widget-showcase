const WORKSPACE_ROLE_CAPABILITIES = {
    "workspace-admin": {
        manageWidgets: true,
        manageWorkspaces: true,
        manageApps: true,
        manageAccess: true,
        switchAppChannel: true,
    },
    "workspace-member": {
        manageWidgets: false,
        manageWorkspaces: false,
        manageApps: false,
        manageAccess: false,
        switchAppChannel: false,
    },
    "workspace-viewer": {
        manageWidgets: false,
        manageWorkspaces: false,
        manageApps: false,
        manageAccess: false,
        switchAppChannel: false,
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
        teams: [
            "team-core",
            "team-investment-research",
            "team-portfolio-management",
            "team-workflow-automation",
            "team-client-reporting",
            "team-risk-management",
            "team-regulatory-reporting",
            "team-finance-accounting",
            "team-treasury-capital",
            "team-people-rewards",
            "team-trading-execution",
            "team-data-governance",
            "team-analytics-reporting",
        ],
        role: "workspace-admin",
    },
    {
        id: "analyst",
        name: "Morgan Analyst",
        email: "morgan.analyst@showcase.test",
        description:
            "Analytics member with locked and hidden apps, workspaces, and widgets.",
        groups: ["showcase-members", "analytics"],
        teams: [
            "team-investment-research",
            "team-workflow-automation",
            "team-client-reporting",
            "team-risk-management",
            "team-analytics-reporting",
        ],
        role: "workspace-member",
    },
    {
        id: "viewer",
        name: "Riley Viewer",
        email: "riley.viewer@showcase.test",
        description:
            "Restricted viewer with the most locks and hidden resources.",
        groups: ["showcase-viewers"],
        teams: [],
        role: "workspace-viewer",
    },
];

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
    return (
        WORKSPACE_ROLE_CAPABILITIES[role] ??
        WORKSPACE_ROLE_CAPABILITIES["workspace-viewer"]
    );
}
