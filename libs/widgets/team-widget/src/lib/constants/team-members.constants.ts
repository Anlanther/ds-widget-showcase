import { TeamMember } from "../models/team-member.model";

export const MEMBERS_BY_PRESET: Readonly<
    Record<string, readonly TeamMember[]>
> = {
    studio: [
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
    atlas: [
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
            id: "noah",
            name: "Noah Williams",
            role: "Staff engineer",
            status: "online",
            tone: "info",
            badge: "Maintainer",
            badgeVariant: "info",
        },
        {
            id: "sofia",
            name: "Sofia Rossi",
            role: "Product manager",
            status: "away",
            tone: "success",
            badge: "Editor",
            badgeVariant: "neutral",
        },
    ],
    directory: [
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
            id: "noah",
            name: "Noah Williams",
            role: "Staff engineer",
            status: "online",
            tone: "info",
            badge: "Maintainer",
            badgeVariant: "info",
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
            id: "sofia",
            name: "Sofia Rossi",
            role: "Product manager",
            status: "away",
            tone: "warning",
            badge: "Editor",
            badgeVariant: "neutral",
        },
        {
            id: "jonas",
            name: "Jonas Weber",
            role: "Product designer",
            status: "offline",
            tone: "info",
            badge: "Viewer",
            badgeVariant: "outline",
        },
        {
            id: "aiko",
            name: "Aiko Tanaka",
            role: "UX researcher",
            status: "online",
            tone: "danger",
            badge: "Viewer",
            badgeVariant: "outline",
        },
    ],
};

export const TEAM_FOLLOW_ADDED_NOTE = "Added to followed people";
export const TEAM_FOLLOW_REMOVED_NOTE = "Removed from followed people";
export const TEAM_INVITE_NOTE = "Invite link ready to share";
