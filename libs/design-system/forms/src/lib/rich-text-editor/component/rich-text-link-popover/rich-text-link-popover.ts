import {
    Component,
    ElementRef,
    afterNextRender,
    input,
    model,
    output,
    viewChild,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsButton } from "@design-system/ui";

@Component({
    selector: "ds-rich-text-link-popover",
    imports: [DsButton],
    templateUrl: "./rich-text-link-popover.html",
    styleUrl: "./rich-text-link-popover.scss",
})
export class DsRichTextLinkPopover {
    private readonly inputRef =
        viewChild<ElementRef<HTMLInputElement>>("inputEl");

    readonly value = model<string>("");
    readonly size = input<DsSize | undefined>(undefined);
    readonly inputId = input.required<string>();

    readonly apply = output<void>();
    readonly cancel = output<void>();

    constructor() {
        afterNextRender(() => {
            const input = this.inputRef()?.nativeElement;
            input?.focus();
            input?.select();
        });
    }

    protected onValueChange(event: Event): void {
        this.value.set((event.target as HTMLInputElement).value);
    }

    protected onKeydown(event: KeyboardEvent): void {
        if (event.key === "Enter") {
            event.preventDefault();
            this.apply.emit();
        } else if (event.key === "Escape") {
            event.preventDefault();
            this.cancel.emit();
        }
    }
}
