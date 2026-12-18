import { DEFAULT_TEAM_WIDGET_STATE } from "../../../../shared-state/src";
import type { TeamWidgetState } from "../../../../shared-state/src";

export const TEAM_WIDGET_MOCK_STATES: Readonly<Record<string, TeamWidgetState>> =
    {
        studio: DEFAULT_TEAM_WIDGET_STATE,
        atlas: {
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
        },
        directory: {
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
        },
    };
