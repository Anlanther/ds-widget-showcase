import {
    ChangeDetectionStrategy,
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
import { DsIconButton } from "@design-system/ui";
import { DsOverlayRef, DsOverlayService } from "../overlay/overlay";

export type DsBottomSheetDismissReason =
    | "backdrop"
    | "close"
    | "escape"
    | "outside"
    | "programmatic";

@Directive({
    selector: "[dsBottomSheetFooter]",
})
export class DsBottomSheetFooter {}

@Directive({
    selector: "[dsBottomSheetHeaderAction]",
})
export class DsBottomSheetHeaderAction {}

let nextSheetId = 0;

@Component({
    selector: "ds-bottom-sheet",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DsIconButton],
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

    readonly open = model<boolean>(false);
    readonly heading = input<string | undefined>(undefined);
    readonly subheading = input<string | undefined>(undefined);
    readonly size = input<DsSize | undefined>(undefined);
    readonly showHandle = input<boolean>(true);
    readonly showClose = input<boolean>(true);
    readonly closeLabel = input<string>("Close sheet");
    readonly closeOnBackdrop = input<boolean>(true);
    readonly closeOnEscape = input<boolean>(true);
    readonly ariaLabel = input<string | undefined>(undefined);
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
