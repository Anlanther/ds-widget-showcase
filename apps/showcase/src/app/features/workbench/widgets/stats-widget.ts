import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    signal,
} from "@angular/core";
import {
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCard,
    DsCardFooter,
    DsCardHeaderAction,
    DsCardIconTone,
    DsIcon,
} from "@design-system/ui";

interface StatItem {
    readonly label: string;
    readonly value: string;
    readonly change: string;
    readonly trendIcon: string;
    readonly variant: DsBadgeVariant;
}

const STATS_BY_PRESET: Readonly<Record<string, readonly StatItem[]>> = {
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

@Component({
    selector: "app-stats-widget",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsBadge,
        DsButton,
        DsIcon,
    ],
    templateUrl: './stats-widget.html',
    styleUrl: './stats-widget.scss',
})
export class StatsWidget {
    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly preset = input<string | undefined>(undefined);

    protected readonly refreshing = signal(false);
    protected readonly status = signal("Synced just now");
    protected readonly stats = computed(
        () =>
            STATS_BY_PRESET[this.preset() ?? "studio"] ??
            STATS_BY_PRESET["studio"],
    );

    protected refresh(): void {
        if (this.refreshing()) {
            return;
        }
        this.refreshing.set(true);
        this.status.set("Refreshing metrics...");
        setTimeout(() => {
            this.refreshing.set(false);
            this.status.set("Synced just now");
        }, 650);
    }

    protected openReport(): void {
        this.status.set("Report opened in a new view");
    }
}
