import {
    Component,
    input,
    model,
    output,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "@design-system/ui";

export type DsChipVariant = "default" | "primary";

/** Standalone chip supporting selection, activation, removal, and projection. */
@Component({
    selector: "ds-chip",
    imports: [DsIcon],
    templateUrl: "./chip.html",
    styleUrl: "./chip.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[attr.data-variant]": "variant()",
        "[attr.data-selected]": "selected() ? 'true' : null",
        "[attr.data-disabled]": "disabled() ? 'true' : null",
    },
})
export class DsChip {
    /** Chip label; when empty, projected content renders instead. */
    readonly label = input<string | undefined>(undefined);
    /** Icon name before the label. */
    readonly icon = input<string | undefined>(undefined);
    /** Selected state; supports two-way binding and toggles when selectable. */
    readonly selected = model<boolean>(false);
    /** Controls whether activation toggles selected and sets aria-pressed. */
    readonly selectable = input<boolean>(true);
    /** When true, the main area gets button role and tabindex. */
    readonly interactive = input<boolean>(true);
    /** Renders a remove button. */
    readonly removable = input<boolean>(false);
    /** Disables interaction with the component. */
    readonly disabled = input<boolean>(false);
    /** Chip visual variant. */
    readonly variant = input<DsChipVariant>("default");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Base label for the remove button. */
    readonly removeLabel = input<string>("Remove");
    /** Fallback label when label is empty. */
    readonly ariaLabel = input<string | undefined>(undefined);

    readonly activated = output<Event>();
    readonly removed = output<MouseEvent>();

    protected activate(event: Event): void {
        if (this.disabled() || !this.interactive()) {
            return;
        }
        this.activated.emit(event);
        if (this.selectable()) {
            this.selected.set(!this.selected());
        }
    }

    protected onKeydown(event: KeyboardEvent): void {
        if (!this.interactive() || this.disabled()) {
            return;
        }
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            this.activate(event);
        }
    }

    protected onRemove(event: MouseEvent): void {
        event.stopPropagation();
        if (this.disabled()) {
            return;
        }
        this.removed.emit(event);
    }

    protected removeAriaLabel(): string {
        return this.label()
            ? `${this.removeLabel()} ${this.label()}`
            : this.removeLabel();
    }
}
