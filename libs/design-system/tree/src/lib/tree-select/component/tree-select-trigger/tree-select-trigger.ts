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
    selector: "ds-tree-select-trigger",
    imports: [DsIcon],
    templateUrl: "./tree-select-trigger.html",
    styleUrl: "./tree-select-trigger.scss",
})
export class DsTreeSelectTrigger {
    private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly triggerRef =
        viewChild<ElementRef<HTMLButtonElement>>("triggerEl");

    readonly hostElement = this.hostRef.nativeElement;

    readonly triggerId = input.required<string>();
    readonly open = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly invalid = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly required = input<boolean>(false);
    readonly hasValue = input<boolean>(false);
    readonly displayText = input.required<string>();
    readonly labelledBy = input<string | null>(null);
    readonly ariaLabel = input<string | null>(null);
    readonly panelId = input.required<string>();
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

    protected onTriggerFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onTriggerBlur(event: FocusEvent): void {
        this.blurred.emit(event);
    }

    protected onClearClick(event: MouseEvent): void {
        event.stopPropagation();
        this.clearRequested.emit();
    }
}
