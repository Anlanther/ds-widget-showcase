import {
    Component,
    DestroyRef,
    computed,
    inject,
    input,
    linkedSignal,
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
import { SharedStateService } from "@shared-state/shared-state";
import type { WidgetActionHandler } from "@shared-state/shared-state";
import {
    DEFAULT_STATS_STATE,
    STATS_REFRESH_DELAY_MS,
    STATS_REFRESHING_STATUS,
    STATS_REPORT_OPENED_STATUS,
    STATS_SYNCED_STATUS,
} from "../constants/stats.constants";
import type { StatsState } from "../models/stat-item.model";

@Component({
    selector: "app-stats",
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsBadge,
        DsButton,
        DsIcon,
    ],
    templateUrl: "./stats.html",
    styleUrl: "./stats.scss",
})
export class Stats {
    private readonly destroyRef = inject(DestroyRef);
    private readonly showcaseState = inject(SharedStateService);
    private refreshTimeout: ReturnType<typeof setTimeout> | undefined;

    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly widgetId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly onAction = input<WidgetActionHandler | undefined>(undefined);

    private readonly hostState =
        this.showcaseState.selectWidgetState<StatsState>(
            this.widgetId,
            this.workspaceId,
        );

    protected readonly refreshing = signal(false, {
        debugName: "statsWidget.refreshing",
    });
    protected readonly status = linkedSignal<StatsState | undefined, string>({
        source: this.hostState,
        computation: (state) => state?.status ?? STATS_SYNCED_STATUS,
        debugName: "statsWidget.status",
    });
    protected readonly stats = computed(
        () => this.hostState()?.stats ?? DEFAULT_STATS_STATE.stats,
        { debugName: "statsWidget.stats" },
    );

    constructor() {
        this.destroyRef.onDestroy(() => {
            if (this.refreshTimeout !== undefined) {
                clearTimeout(this.refreshTimeout);
            }
        });
    }

    protected refresh(): void {
        if (this.refreshing()) {
            return;
        }
        this.refreshing.set(true);
        this.status.set(STATS_REFRESHING_STATUS);
        this.refreshTimeout = setTimeout(() => {
            this.refreshTimeout = undefined;
            this.refreshing.set(false);
            this.status.set(STATS_SYNCED_STATUS);
        }, STATS_REFRESH_DELAY_MS);
    }

    protected openReport(): void {
        this.status.set(STATS_REPORT_OPENED_STATUS);
        this.onAction()?.({
            type: "notify",
            message: STATS_REPORT_OPENED_STATUS,
        });
    }
}
