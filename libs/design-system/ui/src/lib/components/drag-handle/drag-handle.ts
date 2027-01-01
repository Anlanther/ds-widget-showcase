import {
    Component,
    ElementRef,
    computed,
    input,
    viewChild,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsIcon } from "../icon/icon";

/** Shared six-dot drag handle that is decorative or an interactive button when labeled. */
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

    /** Accessible label; setting it switches from a decorative handle to an interactive button. */
    readonly label = input<string | undefined>(undefined);
    /** Native tooltip on the interactive button. */
    readonly title = input<string | undefined>(undefined);
    /** Disables the interactive button. */
    readonly disabled = input<boolean>(false);
    /** Shows the grabbing cursor and active surface while dragging. */
    readonly active = input<boolean>(false);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);

    protected readonly interactive = computed(() => Boolean(this.label()));

    focus(options?: FocusOptions): void {
        this.buttonRef()?.nativeElement.focus(options);
    }
}
