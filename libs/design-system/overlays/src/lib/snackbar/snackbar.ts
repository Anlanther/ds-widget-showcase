import {
    Component,
    DestroyRef,
    ElementRef,
    TemplateRef,
    effect,
    inject,
    input,
    model,
    output,
    viewChild,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsOverlayRef, DsOverlayService } from "../overlay/overlay";
import {
    DsSnackbarDismissReason,
    DsSnackbarPanel,
    DsSnackbarPosition,
    DsSnackbarVariant,
} from "./snackbar-panel";

/** Declarative snackbar notification rendered through the overlay service. */
@Component({
    selector: "ds-snackbar",
    imports: [DsSnackbarPanel],
    templateUrl: "./snackbar.html",
    styleUrl: "./snackbar.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsSnackbar {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly overlayService = inject(DsOverlayService);
    private readonly templateRef =
        viewChild<TemplateRef<unknown>>("overlayTemplate");
    private overlayRef: DsOverlayRef | null = null;
    private dismissTimer: ReturnType<typeof setTimeout> | null = null;

    /** Open state; supports two-way binding. */
    readonly open = model<boolean>(false);
    /** Displayed notification text. */
    readonly message = input<string>("");
    /** Optional action button label. */
    readonly actionLabel = input<string | undefined>(undefined);
    /** Snackbar tone variant. */
    readonly variant = input<DsSnackbarVariant>("neutral");
    /** Snackbar viewport position. */
    readonly position = input<DsSnackbarPosition>("bottom-center");
    /** Auto-dismiss duration in milliseconds; values greater than 0 start a timer. */
    readonly duration = input<number>(4000);
    /** Whether the notification renders a dismiss button. */
    readonly dismissible = input<boolean>(true);
    /** Accessible label for the dismiss button. */
    readonly closeLabel = input<string>("Dismiss notification");
    /** ARIA live politeness; resolves to assertive for danger and warning, otherwise polite. */
    readonly ariaLive = input<"polite" | "assertive" | undefined>(undefined);
    /** Sets density for the host and overlay; inherits when omitted. */
    readonly size = input<DsSize | undefined>(undefined);

    readonly action = output<void>();
    readonly dismissed = output<DsSnackbarDismissReason>();
    readonly closed = output<void>();

    protected readonly resolvedAriaLive = (): "polite" | "assertive" =>
        this.ariaLive() ??
        (this.variant() === "danger" || this.variant() === "warning"
            ? "assertive"
            : "polite");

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
            this.clearTimer();
            this.overlayRef?.close("programmatic");
            this.overlayRef = null;
        });
    }

    close(reason: DsSnackbarDismissReason = "programmatic"): void {
        this.clearTimer();
        this.overlayRef?.close(reason);
    }

    protected onAction(): void {
        this.action.emit();
        this.close("action");
    }

    private show(template: TemplateRef<unknown>): void {
        let ref: DsOverlayRef | null = null;
        ref = this.overlayService.openTemplate({
            template,
            modal: false,
            zIndex: "toast",
            interactive: true,
            lockScroll: false,
            trapFocus: false,
            focusOnOpen: false,
            restoreFocus: false,
            closeOnEscape: true,
            closeOnOutsidePointer: false,
            density: this.size() ?? undefined,
            onClose: (reason) => {
                if (this.overlayRef !== ref) {
                    return;
                }
                this.clearTimer();
                this.overlayRef = null;
                if (this.open()) {
                    this.open.set(false);
                }
                this.dismissed.emit(reason as DsSnackbarDismissReason);
                this.closed.emit();
            },
        });
        this.overlayRef = ref;

        const duration = this.duration();
        if (duration > 0) {
            this.dismissTimer = setTimeout(
                () => this.overlayRef?.close("timeout"),
                duration,
            );
        }
    }

    private clearTimer(): void {
        if (this.dismissTimer !== null) {
            clearTimeout(this.dismissTimer);
            this.dismissTimer = null;
        }
    }
}
