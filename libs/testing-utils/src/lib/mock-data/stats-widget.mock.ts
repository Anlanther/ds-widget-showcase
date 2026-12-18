export const STATS_WIDGET_MOCK_STATES: Readonly<Record<string, unknown>> = {
    studio: {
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
    },
    atlas: {
        stats: [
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
    },
    team: {
        stats: [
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
    },
};
