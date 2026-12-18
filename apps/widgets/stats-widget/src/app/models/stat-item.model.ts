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
