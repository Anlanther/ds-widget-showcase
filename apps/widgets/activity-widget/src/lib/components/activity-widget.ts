import { Component, computed, input, linkedSignal } from "@angular/core";
import type { WidgetActionHandler } from "@showcase/state";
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
import { EVENTS_BY_PRESET } from "../constants/activity-events.constants";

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
    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly preset = input<string | undefined>(undefined);
    readonly widgetId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly onAction = input<WidgetActionHandler | undefined>(undefined);

    protected readonly cleared = linkedSignal<string | undefined, boolean>({
        source: this.preset,
        computation: () => false,
    });
    protected readonly events = computed(
        () =>
            EVENTS_BY_PRESET[this.preset() ?? "analytics"] ??
            EVENTS_BY_PRESET["analytics"],
    );

    protected markAllRead(): void {
        this.cleared.set(true);
        this.onAction()?.({
            type: "notify",
            message: `${this.title()} events marked as read`,
        });
    }
}
