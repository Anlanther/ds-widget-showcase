import {
    Component,
    ElementRef,
    computed,
    input,
    output,
    viewChild,
} from "@angular/core";
import { DsIcon } from "@design-system/ui";

@Component({
    selector: "ds-datepicker-trigger",
    imports: [DsIcon],
    templateUrl: "./datepicker-trigger.html",
    styleUrl: "./datepicker-trigger.scss",
})
export class DsDatepickerTrigger {
    private readonly controlRef =
        viewChild<ElementRef<HTMLDivElement>>("controlEl");
    private readonly triggerRef =
        viewChild<ElementRef<HTMLButtonElement>>("triggerEl");

    readonly triggerId = input.required<string>();
    readonly labelId = input.required<string>();
    readonly panelId = input.required<string>();
    readonly hintId = input.required<string>();
    readonly errorId = input.required<string>();

    readonly label = input<string | undefined>(undefined);
    readonly hint = input<string | undefined>(undefined);
    readonly error = input<string | undefined>(undefined);
    readonly name = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly displayText = input.required<string>();
    readonly hasSelection = input.required<boolean>();
    readonly describedBy = input<string | null>(null);
    readonly open = input.required<boolean>();
    readonly disabled = input.required<boolean>();
    readonly readonly = input.required<boolean>();
    readonly required = input.required<boolean>();
    readonly invalid = input.required<boolean>();
    readonly showClear = input.required<boolean>();
    readonly clearLabel = input.required<string>();

    readonly toggled = output<void>();
    readonly openRequested = output<void>();
    readonly cleared = output<void>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    readonly anchorElement = computed(
        () => this.controlRef()?.nativeElement ?? null,
    );

    focusTrigger(): void {
        this.triggerRef()?.nativeElement.focus();
    }

    protected onTriggerClick(): void {
        this.toggled.emit();
    }

    protected onTriggerKeydown(event: KeyboardEvent): void {
        if (this.disabled()) {
            return;
        }
        if (event.key === "ArrowDown") {
            event.preventDefault();
            this.openRequested.emit();
        }
    }

    protected onClearClick(event: MouseEvent): void {
        event.stopPropagation();
        this.cleared.emit();
    }

    protected onFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onBlur(event: FocusEvent): void {
        this.blurred.emit(event);
    }
}
