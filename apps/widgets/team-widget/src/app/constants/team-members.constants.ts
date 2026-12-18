import type { TeamWidgetState } from "../models/team-member.model";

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

export const TEAM_FOLLOW_ADDED_NOTE = "Added to followed people";
export const TEAM_FOLLOW_REMOVED_NOTE = "Removed from followed people";
export const TEAM_INVITE_NOTE = "Invite link ready to share";
