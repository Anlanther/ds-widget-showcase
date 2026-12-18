import type {
    DsAvatarStatus,
    DsAvatarTone,
    DsBadgeVariant,
} from "@design-system/ui";

export interface TeamMember {
    readonly id: string;
    readonly name: string;
    readonly role: string;
    readonly status: DsAvatarStatus;
    readonly tone: DsAvatarTone;
    readonly badge?: string;
    readonly badgeVariant?: DsBadgeVariant;
}

export interface TeamWidgetState {
    readonly members: readonly TeamMember[];
    readonly query?: string;
    readonly followed?: readonly string[];
    readonly note?: string;
}

export const DEFAULT_TEAM_WIDGET_STATE: TeamWidgetState = {
    members: [
        {
            id: "maya",
            name: "Maya Chen",
            role: "Design lead",
            status: "online",
            tone: "primary",
            badge: "Owner",
            badgeVariant: "primary",
        },
        {
            id: "jonas",
            name: "Jonas Weber",
            role: "Product designer",
            status: "away",
            tone: "info",
            badge: "Editor",
            badgeVariant: "neutral",
        },
        {
            id: "priya",
            name: "Priya Nair",
            role: "Frontend engineer",
            status: "online",
            tone: "success",
            badge: "Editor",
            badgeVariant: "neutral",
        },
        {
            id: "leo",
            name: "Leo Santos",
            role: "Content strategist",
            status: "offline",
            tone: "warning",
            badge: "Viewer",
            badgeVariant: "outline",
        },
    ],
};
