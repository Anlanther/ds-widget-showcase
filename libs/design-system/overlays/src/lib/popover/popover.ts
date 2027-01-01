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

/** Marks projected content as popover header metadata. */
@Directive({
    selector: "[dsPopoverHeaderMeta]",
})
export class DsPopoverHeaderMeta {}

let nextPopoverId = 0;

/** Icon-button trigger and non-modal anchored dialog panel. */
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

    /** Open state; supports two-way binding. */
    readonly open = model<boolean>(false);
    /** Icon name rendered on the trigger button; default info. */
    readonly triggerIcon = input<string>("info");
    /** Accessible label for the trigger button. */
    readonly triggerLabel = input<string>("Open popover");
    /** Button variant of the trigger. */
    readonly triggerVariant = input<DsButtonVariant>("ghost");
    /** Shape of the trigger icon button. */
    readonly triggerShape = input<DsIconButtonShape>("circle");
    /** Optional badge passed to the trigger. */
    readonly triggerBadge = input<string | number | undefined>(undefined);
    /** Optional heading used as the accessible name through aria-labelledby. */
    readonly heading = input<string | undefined>(undefined);
    /** Fallback accessible name when no heading is provided. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Preferred panel placement; default bottom-end. */
    readonly placement = input<DsPopoverPlacement>("bottom-end");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Renders the header close button. */
    readonly showClose = input<boolean>(true);
    /** Accessible label for the close button. */
    readonly closeLabel = input<string>("Close popover");
    /** Optional close-button size; inherits surrounding density when omitted. */
    readonly closeSize = input<DsSize | undefined>(undefined);
    /** Closes on Escape through the overlay service. */
    readonly closeOnEscape = input<boolean>(true);
    /** Optional CSS width applied through the popover width custom property and clamped to the viewport. */
    readonly width = input<string | undefined>(undefined);
    /** Optional CSS max-height applied through the popover max height custom property. */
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
