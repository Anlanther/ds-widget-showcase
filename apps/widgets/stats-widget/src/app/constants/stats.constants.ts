import type { StatsWidgetState } from "../models/stat-item.model";

export const DEFAULT_STATS_WIDGET_STATE: StatsWidgetState = {
    stats: [
        {
            label: "Active projects",
            value: "12",
            change: "+3 this week",
            trendIcon: "trend-up",
            variant: "success",
        },
        {
            label: "Open tasks",
            value: "38",
            change: "-6 this week",
            trendIcon: "trend-down",
            variant: "success",
        },
        {
            label: "Avg. cycle time",
            value: "2.4d",
            change: "+0.2d",
            trendIcon: "trend-up",
            variant: "warning",
        },
    ],
};

export const STATS_SYNCED_STATUS = "Synced just now";
export const STATS_REFRESHING_STATUS = "Refreshing metrics...";
export const STATS_REPORT_OPENED_STATUS = "Report opened in a new view";
export const STATS_REFRESH_DELAY_MS = 650;
