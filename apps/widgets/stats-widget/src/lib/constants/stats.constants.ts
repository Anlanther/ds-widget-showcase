import { StatItem } from "../models/stat-item.model";

export const STATS_BY_PRESET: Readonly<
    Record<string, readonly StatItem[]>
> = {
    studio: [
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
    atlas: [
        {
            label: "Tasks completed",
            value: "86%",
            change: "+9% this sprint",
            trendIcon: "trend-up",
            variant: "success",
        },
        {
            label: "Open blockers",
            value: "2",
            change: "-1 this week",
            trendIcon: "trend-down",
            variant: "success",
        },
        {
            label: "Releases shipped",
            value: "4",
            change: "+1 this month",
            trendIcon: "trend-up",
            variant: "info",
        },
    ],
    team: [
        {
            label: "Headcount",
            value: "24",
            change: "+2 this quarter",
            trendIcon: "trend-up",
            variant: "success",
        },
        {
            label: "Online now",
            value: "9",
            change: "+3 this hour",
            trendIcon: "trend-up",
            variant: "info",
        },
        {
            label: "Open roles",
            value: "3",
            change: "No change",
            trendIcon: "minus",
            variant: "outline",
        },
    ],
};

export const STATS_SYNCED_STATUS = "Synced just now";
export const STATS_REFRESHING_STATUS = "Refreshing metrics...";
export const STATS_REPORT_OPENED_STATUS = "Report opened in a new view";
export const STATS_REFRESH_DELAY_MS = 650;
