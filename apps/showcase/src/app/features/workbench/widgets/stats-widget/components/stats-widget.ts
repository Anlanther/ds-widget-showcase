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
import {
    STATS_BY_PRESET,
    STATS_REFRESH_DELAY_MS,
    STATS_REFRESHING_STATUS,
    STATS_REPORT_OPENED_STATUS,
    STATS_SYNCED_STATUS,
} from "../constants/stats.constants";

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
    templateUrl: "./stats-widget.html",
    styleUrl: "./stats-widget.scss",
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
    protected readonly status = signal(STATS_SYNCED_STATUS);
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
        this.status.set(STATS_REFRESHING_STATUS);
        setTimeout(() => {
            this.refreshing.set(false);
            this.status.set(STATS_SYNCED_STATUS);
        }, STATS_REFRESH_DELAY_MS);
    }

    protected openReport(): void {
        this.status.set(STATS_REPORT_OPENED_STATUS);
    }
}
