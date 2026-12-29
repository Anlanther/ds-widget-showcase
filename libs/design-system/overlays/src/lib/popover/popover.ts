import {
    Component,
    DestroyRef,
    Directive,
    ElementRef,
    TemplateRef,
    computed,
    contentChild,
    effect,
    inject,
    input,
    model,
    output,
    viewChild,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import {
    DsButtonVariant,
    DsIconButton,
    DsIconButtonShape,
} from "@design-system/ui";
import {
    DsOverlayPlacement,
    DsOverlayRef,
    DsOverlayService,
} from "../overlay/overlay";

export type DsPopoverPlacement = DsOverlayPlacement;

@Directive({
    selector: "[dsPopoverHeaderMeta]",
})
export class DsPopoverHeaderMeta {}

let nextPopoverId = 0;

@Component({
    selector: "ds-popover",
    imports: [DsIconButton],
    templateUrl: "./popover.html",
    styleUrl: "./popover.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsPopover {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly overlayService = inject(DsOverlayService);
    private readonly templateRef =
        viewChild<TemplateRef<unknown>>("overlayTemplate");
    private readonly fallbackId = `ds-popover-${++nextPopoverId}`;
    private overlayRef: DsOverlayRef | null = null;

    readonly open = model<boolean>(false);
    readonly triggerIcon = input<string>("info");
    readonly triggerLabel = input<string>("Open popover");
    readonly triggerVariant = input<DsButtonVariant>("ghost");
    readonly triggerShape = input<DsIconButtonShape>("circle");
    readonly triggerBadge = input<string | number | undefined>(undefined);
    readonly heading = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly placement = input<DsPopoverPlacement>("bottom-end");
    readonly size = input<DsSize | undefined>(undefined);
    readonly showClose = input<boolean>(true);
    readonly closeLabel = input<string>("Close popover");
    readonly closeSize = input<DsSize | undefined>(undefined);
    readonly closeOnEscape = input<boolean>(true);
    readonly width = input<string | undefined>(undefined);
    readonly maxHeight = input<string | undefined>(undefined);

    readonly opened = output<void>();
    readonly closed = output<void>();

    protected readonly panelId = `${this.fallbackId}-panel`;
    protected readonly headingId = `${this.fallbackId}-heading`;
    protected readonly headerMeta = contentChild(DsPopoverHeaderMeta);
    protected readonly hasHeader = computed(() =>
        Boolean(this.heading() || this.headerMeta() || this.showClose()),
    );

    constructor() {
        effect(() => {
            const open = this.open();
            const template = this.templateRef();
            if (open && template && !this.overlayRef) {
                this.show(template);
            } else if (!open && this.overlayRef) {
                this.overlayRef.close("programmatic");
            }
        });

        inject(DestroyRef).onDestroy(() => {
            this.overlayRef?.close("programmatic");
            this.overlayRef = null;
        });
    }

    close(reason = "programmatic"): void {
        this.overlayRef?.close(reason);
    }

    protected toggleFromTrigger(): void {
        this.open.update((open) => !open);
    }

    protected onCloseClick(): void {
        this.close("close");
    }

    private show(template: TemplateRef<unknown>): void {
        let ref: DsOverlayRef | null = null;
        ref = this.overlayService.openTemplate({
            template,
            anchor: this.host.nativeElement,
            placement: this.placement(),
            modal: false,
            interactive: true,
            lockScroll: false,
            trapFocus: false,
            focusOnOpen: true,
            restoreFocus: true,
            closeOnEscape: this.closeOnEscape(),
            closeOnOutsidePointer: true,
            zIndex: "dropdown",
            density: this.size() ?? undefined,
            onClose: () => {
                if (this.overlayRef !== ref) {
                    return;
                }
                this.overlayRef = null;
                if (this.open()) {
                    this.open.set(false);
                }
                this.closed.emit();
            },
        });
        this.overlayRef = ref;
        this.opened.emit();
    }
}
