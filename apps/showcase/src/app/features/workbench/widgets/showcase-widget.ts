import {
    ChangeDetectionStrategy,
    Component,
    input,
    signal,
} from "@angular/core";
import {
    DsAvatar,
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCard,
    DsCardFooter,
    DsCardHeaderAction,
    DsCardIconTone,
    DsIcon,
    DsIconButton,
    DsSpinner,
} from "@design-system/ui";
import { DsDivider } from "@design-system/ui/layout";

@Component({
    selector: "app-showcase-widget",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsAvatar,
        DsBadge,
        DsButton,
        DsDivider,
        DsIcon,
        DsIconButton,
        DsSpinner,
    ],
    templateUrl: "./showcase-widget.html",
    styleUrl: "./showcase-widget.scss",
})
export class ShowcaseWidget {
    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");

    protected readonly lastAction = signal(
        "Interact with any component to inspect its outputs",
    );

    protected setAction(message: string): void {
        this.lastAction.set(message);
    }

    protected onBadgeRemoved(): void {
        this.lastAction.set("Removable badge emitted removed");
    }
}
