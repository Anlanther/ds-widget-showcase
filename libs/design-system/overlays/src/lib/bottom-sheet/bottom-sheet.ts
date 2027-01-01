import {
    Component,
    DestroyRef,
    Directive,
    ElementRef,
    TemplateRef,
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
    DsHeader,
    DsHeaderAction,
    DsIconButton,
} from "@design-system/ui";
import { DsOverlayRef, DsOverlayService } from "../overlay/overlay";

export type DsBottomSheetDismissReason =
    | "backdrop"
    | "close"
    | "escape"
    | "outside"
    | "programmatic";

/** Marks projected content as the bottom sheet footer. */
@Directive({
    selector: "[dsBottomSheetFooter]",
})
export class DsBottomSheetFooter {}

/** Marks projected content as the bottom sheet header action. */
@Directive({
    selector: "[dsBottomSheetHeaderAction]",
})
export class DsBottomSheetHeaderAction {}

let nextSheetId = 0;

/** Modal bottom sheet panel with heading, actions, footer, and dismiss controls. */
@Component({
    selector: "ds-bottom-sheet",
    imports: [DsHeader, DsHeaderAction, DsIconButton],
    templateUrl: "./bottom-sheet.html",
    styleUrl: "./bottom-sheet.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsBottomSheet {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly overlayService = inject(DsOverlayService);
    private readonly templateRef =
        viewChild<TemplateRef<unknown>>("overlayTemplate");
    private readonly fallbackId = `ds-bottom-sheet-${++nextSheetId}`;
    private overlayRef: DsOverlayRef | null = null;

    /** Open state; supports two-way binding. */
    readonly open = model<boolean>(false);
    /** Optional heading; accessible name via aria-labelledby. */
    readonly heading = input<string | undefined>(undefined);
    /** Optional subheading linked with aria-describedby. */
    readonly subheading = input<string | undefined>(undefined);
    /** Sets density for the host and overlay; inherits when omitted. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Renders the decorative aria-hidden handle. */
    readonly showHandle = input<boolean>(true);
    /** Renders the header close button. */
    readonly showClose = input<boolean>(true);
    /** Close button accessible label; default Close sheet. */
    readonly closeLabel = input<string>("Close sheet");
    /** Whether the backdrop dismisses the sheet. */
    readonly closeOnBackdrop = input<boolean>(true);
    /** Passed as the overlay close on Escape option. */
    readonly closeOnEscape = input<boolean>(true);
    /** Fallback name without heading; template default Panel. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Optional CSS max-height applied to the sheet surface. */
    readonly maxHeight = input<string | undefined>(undefined);

    readonly closed = output<void>();
    readonly dismissed = output<DsBottomSheetDismissReason>();

    protected readonly headingId = `${this.fallbackId}-heading`;
    protected readonly subheadingId = `${this.fallbackId}-subheading`;
    protected readonly footer = contentChild(DsBottomSheetFooter);
    protected readonly headerAction = contentChild(DsBottomSheetHeaderAction);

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

    close(reason: DsBottomSheetDismissReason = "programmatic"): void {
        this.overlayRef?.close(reason);
    }

    protected onBackdropClick(): void {
        if (this.closeOnBackdrop()) {
            this.close("backdrop");
        }
    }

    private show(template: TemplateRef<unknown>): void {
        let ref: DsOverlayRef | null = null;
        ref = this.overlayService.openTemplate({
            template,
            modal: true,
            zIndex: "modal",
            closeOnEscape: this.closeOnEscape(),
            closeOnOutsidePointer: false,
            density: this.size() ?? undefined,
            onClose: (reason) => {
                if (this.overlayRef !== ref) {
                    return;
                }
                this.overlayRef = null;
                if (this.open()) {
                    this.open.set(false);
                }
                this.dismissed.emit(reason as DsBottomSheetDismissReason);
                this.closed.emit();
            },
        });
        this.overlayRef = ref;
    }
}
