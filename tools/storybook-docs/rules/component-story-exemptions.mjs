export const COMPONENT_STORY_EXEMPTION_CATEGORIES = [
    "root-bootstrap",
    "route-wrapper",
    "integration-only",
];

/**
 * Per-project component story exemptions.
 * Keys are Nx project names and entries are relative to the project root.
 * Every entry requires a closed-list category, a reason, a coverage reference
 * and an owning skill. Projects without an entry have zero exemptions.
 */
export const COMPONENT_STORY_EXEMPTIONS = {
    showcase: {
        "src/app/app.ts": {
            category: "root-bootstrap",
            reason: "Root bootstrap component wires global providers and routing only.",
            coverage: "tests/shell/*.spec.ts",
            owner: "showcase-host-manager",
        },
        "src/app/shell/shell.ts": {
            category: "root-bootstrap",
            reason: "Shell route container composes tabs, global chrome and routed pages.",
            coverage: "tests/shell/*.spec.ts",
            owner: "showcase-host-manager",
        },
        "src/app/features/apps/apps-page.ts": {
            category: "route-wrapper",
            reason: "Thin view switcher over the storied AppsDirectory and MyApps components.",
            coverage: "src/app/features/apps/apps-directory.stories.ts",
            owner: "app-creator",
        },
    },
};
