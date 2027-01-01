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

/** Marks projected content as the list item trailing content. */
@Directive({
    selector: "[dsListItemTrailing]",
})
export class DsListItemTrailing {}

/** Row component for lists with text, icons, metadata, link, and button modes. */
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

    /** Primary text. */
    readonly heading = input<string | undefined>(undefined);
    /** Secondary text. */
    readonly description = input<string | undefined>(undefined);
    /** Trailing metadata text. */
    readonly meta = input<string | undefined>(undefined);
    /** Leading icon name. */
    readonly icon = input<string | undefined>(undefined);
    /** Trailing icon name. */
    readonly trailingIcon = input<string | undefined>(undefined);
    /** Renders the row as a link with this href. */
    readonly href = input<string | undefined>(undefined);
    /** Link target; blank sets target to _blank. */
    readonly target = input<"self" | "blank" | undefined>(undefined);
    /** Link rel attribute; defaults to noopener noreferrer when target is blank. */
    readonly rel = input<string | undefined>(undefined);
    /** Makes the row interactive without a link. */
    readonly clickable = input<boolean>(false);
    /** Applies the selected style and sets aria-pressed on clickable rows without href. */
    readonly selected = input<boolean>(false);
    /** Sets aria-current to page. */
    readonly current = input<boolean>(false);
    /** Blocks interaction for interactive rows. */
    readonly disabled = input<boolean>(false);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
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
