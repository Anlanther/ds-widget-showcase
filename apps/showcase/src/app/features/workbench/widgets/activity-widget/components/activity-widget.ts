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
import { EVENTS_BY_PRESET } from "../constants/activity-events.constants";

@Component({
    selector: "app-activity-widget",
    changeDetection: ChangeDetectionStrategy.OnPush,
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

    protected readonly cleared = signal(false);
    protected readonly events = computed(
        () =>
            EVENTS_BY_PRESET[this.preset() ?? "analytics"] ??
            EVENTS_BY_PRESET["analytics"],
    );

    protected markAllRead(): void {
        this.cleared.set(true);
    }
}
