import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
} from "@angular/core";
import { SharedStateService } from "@shared-state/shared-state";
import type { WidgetActionHandler } from "@shared-state/shared-state";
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
    ACTIVITY_MARKED_READ_SUFFIX,
    DEFAULT_ACTIVITY_STATE,
} from "../constants/activity-events.constants";
import type { ActivityState } from "../models/activity-event.model";

@Component({
    selector: "app-activity",
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsBadge,
        DsButton,
        DsIcon,
    ],
    templateUrl: "./activity.html",
    styleUrl: "./activity.scss",
})
export class Activity {
    private readonly showcaseState = inject(SharedStateService);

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
        this.showcaseState.selectWidgetState<ActivityState>(
            this.widgetId,
            this.workspaceId,
        );

    protected readonly cleared = linkedSignal<
        ActivityState | undefined,
        boolean
    >({
        source: this.hostState,
        computation: (state) => state?.cleared ?? false,
        debugName: "activityWidget.cleared",
    });
    protected readonly events = computed(
        () => this.hostState()?.events ?? DEFAULT_ACTIVITY_STATE.events,
        { debugName: "activityWidget.events" },
    );

    protected markAllRead(): void {
        this.cleared.set(true);
        this.onAction()?.({
            type: "notify",
            message: `${this.title()} ${ACTIVITY_MARKED_READ_SUFFIX}`,
        });
    }
}
