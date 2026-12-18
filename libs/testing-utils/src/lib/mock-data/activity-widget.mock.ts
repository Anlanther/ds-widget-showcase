import { DEFAULT_ACTIVITY_WIDGET_STATE } from "../../../../shared-state/src";
import type { ActivityWidgetState } from "../../../../shared-state/src";

export const ACTIVITY_WIDGET_MOCK_STATES: Readonly<
    Record<string, ActivityWidgetState>
> = {
    analytics: DEFAULT_ACTIVITY_WIDGET_STATE,
    atlas: {
        events: [
            {
                id: "review",
                title: "Review requested",
                description: "Maya requested review on Card states.",
                time: "10 min ago",
                icon: "edit",
                tone: "warning",
                unread: true,
            },
            {
                id: "release",
                title: "Release published",
                description: "Atlas v1.4 shipped to production.",
                time: "Yesterday",
                icon: "zap",
                tone: "success",
            },
            {
                id: "comment",
                title: "Comment resolved",
                description: "Token naming thread was resolved.",
                time: "Yesterday",
                icon: "check",
                tone: "info",
            },
        ],
    },
    directory: {
        events: [
            {
                id: "join",
                title: "New teammate joined",
                description: "Priya Nair joined the Product team.",
                time: "Today",
                icon: "user",
                tone: "success",
                unread: true,
            },
            {
                id: "profile",
                title: "Profile updated",
                description: "Noah changed their role to Maintainer.",
                time: "Yesterday",
                icon: "edit",
                tone: "info",
            },
            {
                id: "welcome",
                title: "Welcome pack sent",
                description:
                    "Onboarding checklist shared with two new teammates.",
                time: "2 days ago",
                icon: "mail",
                tone: "primary",
            },
        ],
    },
    roles: {
        events: [
            {
                id: "approved",
                title: "Access approved",
                description: "Editor role approved for 3 members.",
                time: "1 hr ago",
                icon: "shield",
                tone: "success",
                unread: true,
            },
            {
                id: "policy",
                title: "Policy updated",
                description:
                    "Two-factor requirement expanded to all admins.",
                time: "2 days ago",
                icon: "lock",
                tone: "warning",
            },
            {
                id: "revoked",
                title: "Guest removed",
                description: "External access revoked for 2 guests.",
                time: "3 days ago",
                icon: "trash",
                tone: "danger",
            },
        ],
    },
};
