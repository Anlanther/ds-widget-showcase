import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    contentChild,
    inject,
    input,
    model,
    output,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "@design-system/ui";
import { DS_ACCORDION } from "../accordion/accordion.token";

export type DsExpansionPanelVariant = "default" | "flat" | "outlined";

@Directive({
    selector: "[dsExpansionPanelAction]",
})
export class DsExpansionPanelAction {}

let nextExpansionPanelId = 0;

@Component({
    selector: "ds-expansion-panel",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DsIcon],
    templateUrl: "./expansion-panel.html",
    styleUrl: "./expansion-panel.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsExpansionPanel {
    private readonly accordion = inject(DS_ACCORDION, { optional: true });
    private readonly fallbackId = `ds-expansion-panel-${++nextExpansionPanelId}`;

    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly expanded = model<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly hideToggle = input<boolean>(false);
    readonly variant = input<DsExpansionPanelVariant>("default");
    readonly size = input<DsSize | undefined>(undefined);

    readonly opened = output<void>();
    readonly closed = output<void>();
    readonly toggled = output<boolean>();

    protected readonly triggerId = `${this.fallbackId}-trigger`;
    protected readonly contentId = `${this.fallbackId}-content`;
    protected readonly headerAction = contentChild(DsExpansionPanelAction);

    toggle(): void {
        if (this.disabled()) {
            return;
        }
        this.setExpanded(!this.expanded());
    }

    expand(): void {
        if (this.disabled()) {
            return;
        }
        this.setExpanded(true);
    }

    collapse(): void {
        this.setExpanded(false);
    }

    private setExpanded(next: boolean): void {
        if (this.expanded() === next) {
            return;
        }
        this.expanded.set(next);
        if (next) {
            this.accordion?.onPanelExpanded(this);
            this.opened.emit();
        } else {
            this.closed.emit();
        }
        this.toggled.emit(next);
    }
}
