import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    computed,
    input,
    output,
    viewChild,
} from "@angular/core";
import { DsSize } from '@design-system/tokens';
import { DsButtonVariant } from "../button/button";
import { DsIcon } from "../icon/icon";
import { DsSpinner } from "../spinner/spinner";

export type DsIconButtonShape = "circle" | "square";

@Component({
    selector: "ds-icon-button",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DsIcon, DsSpinner],
    templateUrl: './icon-button.html',
    styleUrl: './icon-button.scss',
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsIconButton {
    private readonly buttonRef =
        viewChild<ElementRef<HTMLButtonElement>>("buttonEl");

    readonly icon = input.required<string>();
    readonly label = input.required<string>();
    readonly variant = input<DsButtonVariant>("ghost");
    readonly shape = input<DsIconButtonShape>("circle");
    readonly size = input<DsSize | undefined>(undefined);
    readonly type = input<"button" | "submit" | "reset">("button");
    readonly disabled = input<boolean>(false);
    readonly loading = input<boolean>(false);
    readonly pressed = input<boolean | undefined>(undefined);
    readonly badge = input<string | number | undefined>(undefined);
    readonly loadingLabel = input<string>("Loading");
    readonly hasPopup = input<
        "menu" | "listbox" | "tree" | "grid" | "dialog" | undefined
    >(undefined);
    readonly expanded = input<boolean | undefined>(undefined);
    readonly controls = input<string | undefined>(undefined);

    readonly clicked = output<MouseEvent>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly isDisabled = computed(
        () => this.disabled() || this.loading(),
    );

    protected readonly showBadge = computed(() => {
        const badge = this.badge();
        return badge !== undefined && badge !== null && badge !== "";
    });

    focus(): void {
        this.buttonRef()?.nativeElement.focus();
    }

    protected onClick(event: MouseEvent): void {
        if (this.isDisabled()) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        this.clicked.emit(event);
    }
}
