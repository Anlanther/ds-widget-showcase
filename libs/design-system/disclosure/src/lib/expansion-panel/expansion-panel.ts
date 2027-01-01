import {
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

/** Marks projected content as the expansion panel header action. */
@Directive({
    selector: "[dsExpansionPanelAction]",
})
export class DsExpansionPanelAction {}

let nextExpansionPanelId = 0;

/** Collapsible titled panel with optional icon, action slot, and body region. */
@Component({
    selector: "ds-expansion-panel",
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

    /** Header title text. */
    readonly title = input.required<string>();
    /** Optional secondary header text. */
    readonly subtitle = input<string | undefined>(undefined);
    /** Icon registry key. */
    readonly icon = input<string | undefined>(undefined);
    /** Expanded state; supports two-way binding. */
    readonly expanded = model<boolean>(false);
    /** Disables the trigger and blocks toggle and expand. */
    readonly disabled = input<boolean>(false);
    /** Hides the trailing chevron icon. */
    readonly hideToggle = input<boolean>(false);
    /** Panel visual variant. */
    readonly variant = input<DsExpansionPanelVariant>("default");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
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
