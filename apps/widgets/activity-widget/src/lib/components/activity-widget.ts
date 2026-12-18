import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
} from "@angular/core";
import { ShowcaseStateService } from "../../../../../../libs/shared-state/src";
import type { WidgetActionHandler } from "../../../../../../libs/shared-state/src";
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
    DEFAULT_ACTIVITY_WIDGET_STATE,
} from "../constants/activity-events.constants";
import type { ActivityWidgetState } from "../models/activity-event.model";

@Component({
    selector: "app-activity-widget",
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsBadge,
        DsButton,
        DsIcon,
    ],
    templateUrl: "./activity-widget.html",
    styleUrl: "./activity-widget.scss",
})
export class ActivityWidget {
    private readonly showcaseState = inject(ShowcaseStateService);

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
        this.showcaseState.selectWidgetState<ActivityWidgetState>(
            this.widgetId,
            this.workspaceId,
        );

    protected readonly cleared = linkedSignal<
        ActivityWidgetState | undefined,
        boolean
    >({
        source: this.hostState,
        computation: (state) => state?.cleared ?? false,
    });
    protected readonly events = computed(
        () => this.hostState()?.events ?? DEFAULT_ACTIVITY_WIDGET_STATE.events,
    );

    protected markAllRead(): void {
        this.cleared.set(true);
        this.onAction()?.({
            type: "notify",
            message: `${this.title()} ${ACTIVITY_MARKED_READ_SUFFIX}`,
        });
    }
}
