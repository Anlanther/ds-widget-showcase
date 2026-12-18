import type { DsBadgeVariant } from "@design-system/ui";

export interface StatItem {
    readonly label: string;
    readonly value: string;
    readonly change: string;
    readonly trendIcon: string;
    readonly variant: DsBadgeVariant;
}

export interface StatsWidgetState {
    readonly stats: readonly StatItem[];
    readonly status?: string;
}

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
