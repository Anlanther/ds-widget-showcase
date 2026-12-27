import {
    Component,
    ElementRef,
    inject,
    input,
    output,
    viewChild,
} from "@angular/core";
import { DsIcon } from "@design-system/ui";

@Component({
    selector: "ds-select-trigger",
    imports: [DsIcon],
    templateUrl: "./select-trigger.html",
    styleUrl: "./select-trigger.scss",
})
export class DsSelectTrigger {
    private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly triggerRef =
        viewChild<ElementRef<HTMLButtonElement>>("triggerEl");

    readonly hostElement = this.hostRef.nativeElement;

    readonly inputId = input.required<string>();
    readonly name = input<string | undefined>(undefined);
    readonly open = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly invalid = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly required = input<boolean>(false);
    readonly hasValue = input<boolean>(false);
    readonly displayText = input.required<string>();
    readonly selectedIcon = input<string | undefined>(undefined);
    readonly labelledBy = input<string | null>(null);
    readonly ariaLabel = input<string | null>(null);
    readonly panelId = input.required<string>();
    readonly activeOptionId = input<string | null>(null);
    readonly describedBy = input<string | null>(null);
    readonly showClear = input<boolean>(false);
    readonly clearLabel = input<string>("Clear selection");

    readonly triggerClicked = output<void>();
    readonly triggerKeydown = output<KeyboardEvent>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();
    readonly clearRequested = output<void>();

    focus(): void {
        this.triggerRef()?.nativeElement.focus();
    }

    protected onTriggerClick(): void {
        this.triggerClicked.emit();
    }

    protected onTriggerKeydown(event: KeyboardEvent): void {
        this.triggerKeydown.emit(event);
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onBlur(event: FocusEvent): void {
        this.blurred.emit(event);
    }

    protected onClearClick(event: MouseEvent): void {
        event.stopPropagation();
        this.clearRequested.emit();
    }
}
