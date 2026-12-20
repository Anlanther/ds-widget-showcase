import {
    Component,
    ElementRef,
    computed,
    input,
    viewChild,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "../icon/icon";

@Component({
    selector: "ds-drag-handle",
    imports: [DsIcon],
    templateUrl: "./drag-handle.html",
    styleUrl: "./drag-handle.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[attr.data-active]": "active() ? 'true' : null",
        "[attr.aria-hidden]": "interactive() ? null : 'true'",
    },
})
export class DsDragHandle {
    private readonly buttonRef =
        viewChild<ElementRef<HTMLButtonElement>>("buttonEl");

    readonly label = input<string | undefined>(undefined);
    readonly title = input<string | undefined>(undefined);
    readonly disabled = input<boolean>(false);
    readonly active = input<boolean>(false);
    readonly size = input<DsSize | undefined>(undefined);

    protected readonly interactive = computed(() => Boolean(this.label()));

    focus(options?: FocusOptions): void {
        this.buttonRef()?.nativeElement.focus(options);
    }
}
