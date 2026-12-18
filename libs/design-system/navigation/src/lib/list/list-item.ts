import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    output,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "@design-system/ui";

@Component({
    selector: "ds-list-item",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DsIcon],
    templateUrl: "./list-item.html",
    styleUrl: "./list-item.scss",
    host: {
        role: "listitem",
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsListItem {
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
    protected readonly role = computed(() =>
        this.href() ? null : this.isInteractive() ? "button" : null,
    );
    protected readonly tabIndex = computed(() => {
        if (!this.isInteractive() || this.isDisabled()) {
            return null;
        }
        return 0;
    });
    protected readonly anchorTabIndex = computed(() =>
        this.href() && this.isInteractive() && !this.isDisabled() ? 0 : null,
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

    protected onKeydown(event: KeyboardEvent): void {
        if (!this.isInteractive() || this.href() || this.isDisabled()) {
            return;
        }
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            this.activated.emit(event);
        }
    }
}
