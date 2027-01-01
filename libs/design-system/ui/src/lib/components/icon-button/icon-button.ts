import {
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

/** Accessible icon-only button with variants, shapes, loading and pressed states. */
@Component({
    selector: "ds-icon-button",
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

    /** Icon registry key. */
    readonly icon = input.required<string>();
    /** Visible label and accessible name source. */
    readonly label = input.required<string>();
    /** Visual variant of the component. */
    readonly variant = input<DsButtonVariant>("ghost");
    /** Visual shape of an icon button. */
    readonly shape = input<DsIconButtonShape>("circle");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Native button or input type. */
    readonly type = input<"button" | "submit" | "reset">("button");
    /** Disables interaction with the component. */
    readonly disabled = input<boolean>(false);
    /** Shows a loading state and disables interaction where applicable. */
    readonly loading = input<boolean>(false);
    /** Pressed or toggle state applied with aria-pressed. */
    readonly pressed = input<boolean | undefined>(undefined);
    /** Optional badge passed to the button or trigger. */
    readonly badge = input<string | number | undefined>(undefined);
    /** Accessible label or status text shown while loading. */
    readonly loadingLabel = input<string>("Loading");
    /** Popup type applied to aria-haspopup. */
    readonly hasPopup = input<
        "menu" | "listbox" | "tree" | "grid" | "dialog" | undefined
    >(undefined);
    /** Expanded state; supports two-way binding. */
    readonly expanded = input<boolean | undefined>(undefined);
    /** Id of the element controlled by this button, applied to aria-controls. */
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
