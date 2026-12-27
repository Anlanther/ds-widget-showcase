import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    Directive,
    computed,
    contentChild,
    input,
    output,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "@design-system/ui";

@Directive({
    selector: "[dsListItemTrailing]",
})
export class DsListItemTrailing {}

@Component({
    selector: "ds-list-item",
    imports: [NgTemplateOutlet, DsIcon],
    templateUrl: "./list-item.html",
    styleUrl: "./list-item.scss",
    host: {
        role: "listitem",
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsListItem {
    private readonly trailingContent = contentChild(DsListItemTrailing);

    readonly heading = input<string | undefined>(undefined);
    readonly description = input<string | undefined>(undefined);
    readonly meta = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly trailingIcon = input<string | undefined>(undefined);
    readonly href = input<string | undefined>(undefined);
    readonly target = input<"self" | "blank" | undefined>(undefined);
    readonly rel = input<string | undefined>(undefined);
    readonly clickable = input<boolean>(false);
    readonly selected = input<boolean>(false);
    readonly current = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly size = input<DsSize | undefined>(undefined);

    readonly activated = output<Event>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly isInteractive = computed(
        () => Boolean(this.href()) || this.clickable(),
    );
    protected readonly isDisabled = computed(
        () => this.disabled() && this.isInteractive(),
    );
    protected readonly hasTrailingContent = computed(
        () => this.trailingContent() !== undefined,
    );
    protected readonly anchorTabIndex = computed(() =>
        this.href() && !this.isDisabled() ? 0 : null,
    );
    protected readonly resolvedTarget = computed(() =>
        this.target() === "blank" ? "_blank" : null,
    );
    protected readonly resolvedRel = computed(() => {
        if (this.rel()) {
            return this.rel();
        }
        return this.resolvedTarget() === "_blank"
            ? "noopener noreferrer"
            : null;
    });

    protected onClick(event: MouseEvent): void {
        if (this.isDisabled()) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        if (!this.isInteractive()) {
            event.preventDefault();
            return;
        }
        this.activated.emit(event);
    }
}
