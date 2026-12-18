import {
    ChangeDetectionStrategy,
    Component,
    input,
    model,
    output,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "@design-system/ui";

export type DsChipVariant = "default" | "primary";

@Component({
    selector: "ds-chip",
    changeDetection: ChangeDetectionStrategy.OnPush,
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
    readonly label = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly selected = model<boolean>(false);
    readonly selectable = input<boolean>(true);
    readonly interactive = input<boolean>(true);
    readonly removable = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly variant = input<DsChipVariant>("default");
    readonly size = input<DsSize | undefined>(undefined);
    readonly removeLabel = input<string>("Remove");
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
