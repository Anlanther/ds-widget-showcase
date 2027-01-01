import { Service, inject } from "@angular/core";
import { Subscription } from "rxjs";
import { DsSize } from "@design-system/tokens";
import { DsOverlayRef, DsOverlayService } from "../overlay/overlay";
import {
    DsSnackbarDismissReason,
    DsSnackbarPanel,
    DsSnackbarPosition,
    DsSnackbarVariant,
} from "./snackbar-panel";

export interface DsSnackbarConfig {
    readonly actionLabel?: string;
    readonly variant?: DsSnackbarVariant;
    /** Auto-dismiss delay in milliseconds. Use 0 for a persistent notification. */
    readonly duration?: number;
    readonly position?: DsSnackbarPosition;
    readonly dismissible?: boolean;
    readonly closeLabel?: string;
    readonly ariaLive?: "polite" | "assertive";
    readonly size?: DsSize;
    readonly onAction?: () => void;
    readonly onDismiss?: (reason: DsSnackbarDismissReason) => void;
}

export interface DsSnackbarRef {
    dismiss(): void;
}

/** Imperative service for opening snackbar notifications. */
@Service()
export class DsSnackbarService {
    private readonly overlayService = inject(DsOverlayService);

    show(message: string, config: DsSnackbarConfig = {}): DsSnackbarRef {
        let overlayRef: DsOverlayRef | null = null;
        let timer: ReturnType<typeof setTimeout> | null = null;
        let subscriptions: Subscription | null = null;
        const variant = config.variant ?? "neutral";
        const ariaLive =
            config.ariaLive ??
            (variant === "danger" || variant === "warning"
                ? "assertive"
                : "polite");

        const dismiss = (reason: DsSnackbarDismissReason) => {
            overlayRef?.close(reason);
        };

        overlayRef = this.overlayService.openComponent<DsSnackbarPanel>({
            component: DsSnackbarPanel,
            inputs: {
                message,
                actionLabel: config.actionLabel,
                variant,
                position: config.position ?? "bottom-center",
                dismissible: config.dismissible ?? true,
                closeLabel: config.closeLabel ?? "Dismiss notification",
                ariaLive,
                size: config.size,
            },
            zIndex: "toast",
            modal: false,
            interactive: true,
            lockScroll: false,
            trapFocus: false,
            focusOnOpen: false,
            restoreFocus: false,
            closeOnEscape: true,
            closeOnOutsidePointer: false,
            density: config.size ?? undefined,
            setup: (componentRef) => {
                subscriptions = new Subscription();
                subscriptions.add(
                    componentRef.instance.action.subscribe(() => {
                        config.onAction?.();
                        dismiss("action");
                    }),
                );
                subscriptions.add(
                    componentRef.instance.dismiss.subscribe(() =>
                        dismiss("close"),
                    ),
                );
            },
            onClose: (reason) => {
                if (timer !== null) {
                    clearTimeout(timer);
                    timer = null;
                }
                subscriptions?.unsubscribe();
                subscriptions = null;
                config.onDismiss?.(reason as DsSnackbarDismissReason);
            },
        });

        const duration = config.duration ?? 4000;
        if (duration > 0) {
            timer = setTimeout(() => dismiss("timeout"), duration);
        }

        return {
            dismiss: () => dismiss("programmatic"),
        };
    }
}
