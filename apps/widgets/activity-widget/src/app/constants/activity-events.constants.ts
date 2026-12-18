import type { ActivityWidgetState } from "../models/activity-event.model";

export const DEFAULT_ACTIVITY_WIDGET_STATE: ActivityWidgetState = {
    events: [
        {
            id: "export",
            title: "Export completed",
            description: "Weekly traffic report is ready to download.",
            time: "2 min ago",
            icon: "download",
            tone: "success",
            unread: true,
        },
        {
            id: "goal",
            title: "Goal updated",
            description: "Monthly sessions target raised to 50k.",
            time: "1 hr ago",
            icon: "target",
            tone: "info",
        },
        {
            id: "sync",
            title: "Data source synced",
            description: "Analytics connection refreshed successfully.",
            time: "3 hrs ago",
            icon: "refresh",
            tone: "primary",
        },
    ],
};

export const ACTIVITY_MARKED_READ_SUFFIX = "events marked as read";
