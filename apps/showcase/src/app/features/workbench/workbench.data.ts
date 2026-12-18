import { DsBadgeVariant, DsCardIconTone } from "@design-system/ui";

export type WidgetKind =
    | "metrics"
    | "team"
    | "goals"
    | "settings"
    | "activity"
    | "showcase"
    | "tokens"
    | "surfaces"
    | "controls";

export interface WidgetConfig {
    readonly id: string;
    readonly kind: WidgetKind;
    readonly title: string;
    readonly subtitle?: string;
    readonly icon: string;
    readonly iconTone?: DsCardIconTone;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
    readonly preset?: string;
}

export interface WorkspaceConfig {
    readonly id: string;
    readonly label: string;
    readonly icon: string;
    readonly description: string;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
    readonly widgets: readonly WidgetConfig[];
}

export interface TabConfig {
    readonly id: string;
    readonly label: string;
    readonly icon: string;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
    readonly workspaces: readonly WorkspaceConfig[];
}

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
                        id: "studio-pulse",
                        kind: "metrics",
                        title: "Pulse",
                        subtitle: "Workspace activity at a glance",
                        icon: "activity",
                        iconTone: "primary",
                        badge: "Live",
                        badgeVariant: "success",
                        preset: "studio",
                    },
                    {
                        id: "studio-team",
                        kind: "team",
                        title: "Collaborators",
                        subtitle: "People with access to Studio",
                        icon: "users",
                        iconTone: "info",
                        badge: "4",
                        badgeVariant: "info",
                        preset: "studio",
                    },
                    {
                        id: "studio-goals",
                        kind: "goals",
                        title: "Quarterly goals",
                        subtitle: "Progress across current initiatives",
                        icon: "target",
                        iconTone: "success",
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
                badge: "3",
                badgeVariant: "neutral",
                widgets: [
                    {
                        id: "analytics-goals",
                        kind: "goals",
                        title: "Traffic goals",
                        subtitle: "Monthly acquisition targets",
                        icon: "trend-up",
                        iconTone: "primary",
                        badge: "+12%",
                        badgeVariant: "success",
                        preset: "analytics",
                    },
                    {
                        id: "analytics-activity",
                        kind: "activity",
                        title: "Recent events",
                        subtitle: "Latest workspace activity",
                        icon: "clock",
                        iconTone: "info",
                        badge: "8 new",
                        badgeVariant: "info",
                        preset: "analytics",
                    },
                    {
                        id: "analytics-settings",
                        kind: "settings",
                        title: "Tracking preferences",
                        subtitle: "Choose what Analytics records",
                        icon: "sliders",
                        iconTone: "warning",
                        preset: "analytics",
                    },
                    {
                        id: "analytics-controls",
                        kind: "controls",
                        title: "Notification rules",
                        subtitle: "Interactive form controls styled by tokens",
                        icon: "bell",
                        iconTone: "info",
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
                        id: "atlas-health",
                        kind: "metrics",
                        title: "Project health",
                        subtitle: "Delivery metrics for Atlas",
                        icon: "activity",
                        iconTone: "primary",
                        badge: "On track",
                        badgeVariant: "success",
                        preset: "atlas",
                    },
                    {
                        id: "atlas-activity",
                        kind: "activity",
                        title: "Latest updates",
                        subtitle: "Recent changes in Atlas",
                        icon: "clock",
                        iconTone: "info",
                        preset: "atlas",
                    },
                    {
                        id: "atlas-team",
                        kind: "team",
                        title: "Core team",
                        subtitle: "Owners of the Atlas rollout",
                        icon: "users",
                        iconTone: "info",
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
                        id: "foundations-showcase",
                        kind: "showcase",
                        title: "Component sampler",
                        subtitle: "Library primitives at the current density",
                        icon: "grid",
                        iconTone: "primary",
                    },
                    {
                        id: "foundations-tokens",
                        kind: "tokens",
                        title: "Active token library",
                        subtitle:
                            "Colors, typography, radius, elevation, and motion",
                        icon: "palette",
                        iconTone: "primary",
                        badge: "Live",
                        badgeVariant: "info",
                    },
                    {
                        id: "foundations-surfaces",
                        kind: "surfaces",
                        title: "Surface lab",
                        subtitle:
                            "Compose surface, radius, and elevation tokens",
                        icon: "layers",
                        iconTone: "info",
                        badge: "Interactive",
                        badgeVariant: "primary",
                    },
                    {
                        id: "foundations-settings",
                        kind: "settings",
                        title: "Library preferences",
                        subtitle: "Configure the Foundations workspace",
                        icon: "sliders",
                        iconTone: "warning",
                        preset: "foundations",
                    },
                    {
                        id: "foundations-goals",
                        kind: "goals",
                        title: "Migration progress",
                        subtitle: "Components moved to the new tokens",
                        icon: "target",
                        iconTone: "success",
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
                badge: "12",
                badgeVariant: "neutral",
                widgets: [
                    {
                        id: "directory-team",
                        kind: "team",
                        title: "Team directory",
                        subtitle: "Everyone in the organization",
                        icon: "users",
                        iconTone: "info",
                        badge: "12",
                        badgeVariant: "info",
                        preset: "directory",
                    },
                    {
                        id: "directory-pulse",
                        kind: "metrics",
                        title: "Team pulse",
                        subtitle: "Headcount and availability",
                        icon: "activity",
                        iconTone: "primary",
                        preset: "team",
                    },
                    {
                        id: "directory-activity",
                        kind: "activity",
                        title: "Recent joins",
                        subtitle: "New teammates this month",
                        icon: "clock",
                        iconTone: "success",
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
                        id: "roles-settings",
                        kind: "settings",
                        title: "Policy controls",
                        subtitle: "Govern who can view and edit",
                        icon: "shield",
                        iconTone: "danger",
                        preset: "roles",
                    },
                    {
                        id: "roles-goals",
                        kind: "goals",
                        title: "Access review",
                        subtitle: "Quarterly permissions audit",
                        icon: "target",
                        iconTone: "warning",
                        badge: "Due",
                        badgeVariant: "warning",
                        preset: "roles",
                    },
                    {
                        id: "roles-activity",
                        kind: "activity",
                        title: "Approval log",
                        subtitle: "Recent role and access changes",
                        icon: "clock",
                        iconTone: "info",
                        preset: "roles",
                    },
                ],
            },
        ],
    },
];
