import type { TabConfig } from "../models/workbench.model";

export const APPS_TAB_ID = "apps";

export const WORKSPACE_TABS: readonly TabConfig[] = [
    {
        id: "overview",
        label: "Overview",
        icon: "home",
        workspaces: [
            {
                id: "studio",
                label: "Studio",
                icon: "sparkles",
                description: "Daily creative pulse across your active work.",
                badge: "Active",
                badgeVariant: "success",
                widgets: [
                    {
                        uuid: "98aead9e-afe5-4410-bd39-e1dac5cbeb2c",
                        type: "metrics",
                        badge: "Live",
                        badgeVariant: "success",
                        preset: "studio",
                    },
                    {
                        uuid: "f3e6cbb0-23ef-4810-a0f6-285ff719c5ae",
                        type: "team",
                        badge: "4",
                        badgeVariant: "info",
                        preset: "studio",
                    },
                    {
                        uuid: "5e11f866-5470-49b1-a0e3-bd745ec79645",
                        type: "goals",
                        badge: "On track",
                        badgeVariant: "success",
                        preset: "studio",
                    },
                ],
            },
            {
                id: "analytics",
                label: "Analytics",
                icon: "chart",
                description: "Usage and engagement signals for the workspace.",
                badge: "4",
                badgeVariant: "neutral",
                widgets: [
                    {
                        uuid: "418eef3a-ca6e-466c-b5e1-81e147f2981f",
                        type: "goals",
                        badge: "+12%",
                        badgeVariant: "success",
                        preset: "analytics",
                    },
                    {
                        uuid: "09b91f9a-acc5-4d59-a8c5-97fe13a42463",
                        type: "activity",
                        badge: "8 new",
                        badgeVariant: "info",
                        preset: "analytics",
                    },
                    {
                        uuid: "5d4e173b-dac3-495f-a7bf-960fe8b56a61",
                        type: "settings",
                        preset: "analytics",
                    },
                    {
                        uuid: "ba9ed73a-b727-4ee8-b9b7-0cfc05071eff",
                        type: "controls",
                        badge: "Interactive",
                        badgeVariant: "primary",
                        preset: "analytics",
                    },
                ],
            },
        ],
    },
    {
        id: "projects",
        label: "Projects",
        icon: "folder",
        workspaces: [
            {
                id: "atlas",
                label: "Atlas",
                icon: "layers",
                description: "Design system rollout across product surfaces.",
                badge: "In review",
                badgeVariant: "warning",
                widgets: [
                    {
                        uuid: "7ea6d64d-0259-4fd9-baf3-bfc44758c5a0",
                        type: "metrics",
                        badge: "On track",
                        badgeVariant: "success",
                        preset: "atlas",
                    },
                    {
                        uuid: "f61fe234-9c0d-43e3-b424-89ad5fe6f5ab",
                        type: "activity",
                        preset: "atlas",
                    },
                    {
                        uuid: "59d40154-7f30-454b-97eb-40a54191370e",
                        type: "team",
                        badge: "3",
                        badgeVariant: "info",
                        preset: "atlas",
                    },
                ],
            },
            {
                id: "foundations",
                label: "Foundations",
                icon: "palette",
                description: "Tokens, primitives, and reusable patterns.",
                badge: "v2",
                badgeVariant: "primary",
                widgets: [
                    {
                        uuid: "587395ce-ba59-41ba-82e5-eeee51a65be1",
                        type: "showcase",
                    },
                    {
                        uuid: "dc6c0203-8184-440a-9505-2f407aa0a9b0",
                        type: "tokens",
                        badge: "Live",
                        badgeVariant: "info",
                    },
                    {
                        uuid: "e4cfd706-634c-4ab5-9d73-041ca484ab4d",
                        type: "surfaces",
                        badge: "Interactive",
                        badgeVariant: "primary",
                    },
                    {
                        uuid: "36210d99-6e99-488d-a02b-900b6f815a77",
                        type: "settings",
                        preset: "foundations",
                    },
                    {
                        uuid: "f5d04728-4baa-485e-88c7-69cd8db0fedc",
                        type: "goals",
                        badge: "72%",
                        badgeVariant: "info",
                        preset: "foundations",
                    },
                ],
            },
        ],
    },
    {
        id: "team",
        label: "Team",
        icon: "users",
        workspaces: [
            {
                id: "directory",
                label: "Directory",
                icon: "users",
                description: "People, presence, and team composition.",
                badge: "3",
                badgeVariant: "neutral",
                widgets: [
                    {
                        uuid: "5aabb2c4-6909-4ca4-bdab-60c357d9999c",
                        type: "team",
                        badge: "12",
                        badgeVariant: "info",
                        preset: "directory",
                    },
                    {
                        uuid: "1bf9b4b8-e605-4c93-839c-af02931f5e29",
                        type: "metrics",
                        preset: "team",
                    },
                    {
                        uuid: "8acb3bac-d09a-4d58-96df-1e8809f77998",
                        type: "activity",
                        preset: "directory",
                    },
                ],
            },
            {
                id: "roles",
                label: "Roles",
                icon: "shield",
                description: "Access policies, reviews, and approvals.",
                badge: "2",
                badgeVariant: "warning",
                widgets: [
                    {
                        uuid: "d18dc72d-fdbb-4809-b5f8-a554f6bf547f",
                        type: "settings",
                        preset: "roles",
                    },
                    {
                        uuid: "6c10f70e-5c23-4599-8d42-9fbcbfa63f89",
                        type: "goals",
                        badge: "Due",
                        badgeVariant: "warning",
                        preset: "roles",
                    },
                    {
                        uuid: "ee1f4942-abce-44e7-8d09-28ce40a2e4f4",
                        type: "activity",
                        preset: "roles",
                    },
                ],
            },
        ],
    },
];
