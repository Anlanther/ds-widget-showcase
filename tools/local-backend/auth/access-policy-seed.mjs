import { validateAccessPolicyInput } from "./access-policy-model.mjs";

/** Returns the seeded default policy state for demo restrictions. */
export function createSeedAccessPolicyState() {
    const seedInputs = [
        {
            resource: { kind: "app", appId: "builtin:portfolio-desk" },
            rules: [
                {
                    level: "hidden",
                    groups: ["showcase-viewers"],
                    reason: "Portfolio Desk is restricted to portfolio roles.",
                },
            ],
        },
        {
            resource: { kind: "app", appId: "builtin:console-lab" },
            visibleTo: { roles: ["workspace-admin"] },
            audienceReason: "Console Lab is restricted to workspace admins.",
            rules: [],
        },
        {
            resource: { kind: "widget", widgetType: "showcase-console" },
            visibleTo: { roles: ["workspace-admin"] },
            audienceReason: "Showcase Console is restricted to workspace admins.",
            rules: [],
        },
        {
            resource: {
                kind: "workspace",
                appId: "builtin:orders",
                workspaceKey: "orders",
            },
            rules: [
                {
                    level: "locked",
                    groups: ["showcase-viewers"],
                    reason: "Orders workspace is locked for viewers.",
                },
            ],
        },
        {
            resource: {
                kind: "workspace",
                appId: "builtin:research-workspace",
                workspaceKey: "research",
            },
            rules: [
                {
                    level: "readOnly",
                    groups: ["showcase-viewers"],
                    reason: "Research workspace is read-only for viewers.",
                },
            ],
        },
        {
            resource: {
                kind: "widget",
                widgetType: "credit-ratings",
                appId: "builtin:research-workspace",
                workspaceKey: "research",
            },
            rules: [
                {
                    level: "hidden",
                    groups: ["showcase-viewers"],
                    reason: "Credit ratings require research access.",
                },
            ],
        },
        {
            resource: {
                kind: "widget",
                widgetType: "portfolio-exposure",
                appId: "builtin:research-workspace",
                workspaceKey: "research",
            },
            rules: [
                {
                    level: "hidden",
                    groups: ["showcase-viewers"],
                    reason: "Portfolio exposure requires portfolio access.",
                },
            ],
        },
    ];
    const policies = seedInputs
        .map((input) => validateAccessPolicyInput(input).policy)
        .filter(Boolean);
    return {
        schemaVersion: 1,
        seeded: true,
        revision: 1,
        policies,
    };
}
