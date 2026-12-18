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

export type DsDialogRole = "dialog" | "alertdialog";
export type DsDialogDismissReason =
    | "backdrop"
    | "close"
    | "escape"
    | "outside"
    | "programmatic";

@Directive({
    selector: "[dsDialogFooter]",
})
export class DsDialogFooter {}

@Directive({
    selector: "[dsDialogHeaderAction]",
})
export class DsDialogHeaderAction {}

let nextDialogId = 0;

@Component({
    selector: "ds-dialog",
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DsIconButton],
    templateUrl: "./dialog.html",
    styleUrl: "./dialog.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsDialog {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly overlayService = inject(DsOverlayService);
    private readonly templateRef =
        viewChild<TemplateRef<unknown>>("overlayTemplate");
    private readonly fallbackId = `ds-dialog-${++nextDialogId}`;
    private overlayRef: DsOverlayRef | null = null;

    readonly open = model<boolean>(false);
    readonly heading = input<string | undefined>(undefined);
    readonly description = input<string | undefined>(undefined);
    readonly size = input<DsSize | undefined>(undefined);
    readonly maxWidth = input<string | undefined>(undefined);
    readonly role = input<DsDialogRole>("dialog");
    readonly showClose = input<boolean>(true);
    readonly closeLabel = input<string>("Close dialog");
    readonly closeOnBackdrop = input<boolean>(true);
    readonly closeOnEscape = input<boolean>(true);
    readonly ariaLabel = input<string | undefined>(undefined);

    readonly closed = output<void>();
    readonly dismissed = output<DsDialogDismissReason>();

    protected readonly headingId = `${this.fallbackId}-heading`;
    protected readonly descriptionId = `${this.fallbackId}-description`;
    protected readonly footer = contentChild(DsDialogFooter);
    protected readonly headerAction = contentChild(DsDialogHeaderAction);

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

    close(reason: DsDialogDismissReason = "programmatic"): void {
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
                this.dismissed.emit(reason as DsDialogDismissReason);
                this.closed.emit();
            },
        });
        this.overlayRef = ref;
    }
}
