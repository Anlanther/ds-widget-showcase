import {
    DestroyRef,
    Directive,
    ElementRef,
    inject,
    input,
} from "@angular/core";

let rippleCounter = 0;

/** Attribute directive that renders a pointer-triggered ripple on its host. */
@Directive({
    selector: "[dsRipple]",
    host: {
        "(pointerdown)": "onPointerDown($event)",
        "(keydown)": "onKeyDown($event)",
    },
})
export class DsRipple {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly ripples = new Set<HTMLElement>();
    private changedPosition = false;
    private changedOverflow = false;
    private originalPosition = "";
    private originalOverflow = "";

    /** Disables ripple creation. */
    readonly disabled = input<boolean>(false, { alias: "dsRippleDisabled" });
    /** Originates the ripple from the host center. */
    readonly centered = input<boolean>(false, { alias: "dsRippleCentered" });
    /** Enlarges the ripple beyond the host bounds. */
    readonly unbounded = input<boolean>(false, { alias: "dsRippleUnbounded" });
    /** Applies overflow hidden to the host when needed. */
    readonly clip = input<boolean>(true, { alias: "dsRippleClip" });
    /** Optional CSS colour; defaults to the host currentColor. */
    readonly color = input<string | undefined>(undefined, {
        alias: "dsRippleColor",
    });
    /** Optional ripple radius in pixels; overrides the computed size. */
    readonly radius = input<number | undefined>(undefined, {
        alias: "dsRippleRadius",
    });

    constructor() {
        inject(DestroyRef).onDestroy(() => {
            for (const ripple of this.ripples) {
                ripple.remove();
            }
            this.ripples.clear();
            const style = this.host.nativeElement.style;
            if (this.changedPosition) {
                style.position = this.originalPosition;
            }
            if (this.changedOverflow) {
                style.overflow = this.originalOverflow;
            }
        });
    }

    protected onPointerDown(event: PointerEvent): void {
        this.spawn(event.clientX, event.clientY);
    }

    protected onKeyDown(event: KeyboardEvent): void {
        if (event.key !== "Enter" && event.key !== " ") {
            return;
        }
        const rect = this.host.nativeElement.getBoundingClientRect();
        this.spawn(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }

    private spawn(clientX: number, clientY: number): void {
        const element = this.host.nativeElement;
        if (this.disabled() || this.isDisabledHost(element)) {
            return;
        }
        const view = element.ownerDocument.defaultView;
        if (!view) {
            return;
        }
        if (view.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }

        this.prepareHost(element, view);
        const rect = element.getBoundingClientRect();
        const centered = this.centered();
        const x = centered ? rect.width / 2 : clientX - rect.left;
        const y = centered ? rect.height / 2 : clientY - rect.top;
        const baseSize = Math.max(rect.width, rect.height);
        const radius = this.radius();
        const diameter =
            (radius !== undefined ? radius * 2 : baseSize * 1.8) *
            (this.unbounded() && radius === undefined ? 1.4 : 1);

        const ripple = element.ownerDocument.createElement("span");
        ripple.setAttribute("aria-hidden", "true");
        ripple.dataset["dsRipple"] = String(++rippleCounter);
        const rippleStyle = ripple.style;
        rippleStyle.position = "absolute";
        rippleStyle.pointerEvents = "none";
        rippleStyle.width = `${diameter}px`;
        rippleStyle.height = `${diameter}px`;
        rippleStyle.left = `${x - diameter / 2}px`;
        rippleStyle.top = `${y - diameter / 2}px`;
        rippleStyle.borderRadius = "50%";
        rippleStyle.background = this.resolveColor(this.color());
        rippleStyle.transform = "scale(0)";
        rippleStyle.willChange = "transform, opacity";

        element.appendChild(ripple);
        this.ripples.add(ripple);

        const duration = this.readDuration(element, view);
        const easing =
            view
                .getComputedStyle(element)
                .getPropertyValue("--ds-motion-easing-standard")
                .trim() || "ease-out";

        const animation = ripple.animate(
            [
                { transform: "scale(0)", opacity: 0.9 },
                { transform: "scale(1)", opacity: 0 },
            ],
            { duration, easing, fill: "forwards" },
        );
        const cleanup = () => {
            this.ripples.delete(ripple);
            ripple.remove();
        };
        animation.addEventListener("finish", cleanup, { once: true });
        animation.addEventListener("cancel", cleanup, { once: true });
        view.setTimeout(() => {
            if (ripple.isConnected) {
                cleanup();
            }
        }, duration + 100);
    }

    private prepareHost(element: HTMLElement, view: Window): void {
        const computed = view.getComputedStyle(element);
        const style = element.style;
        if (computed.position === "static") {
            this.originalPosition = style.position;
            style.position = "relative";
            this.changedPosition = true;
        }
        if (this.clip() && computed.overflow === "visible") {
            this.originalOverflow = style.overflow;
            style.overflow = "hidden";
            this.changedOverflow = true;
        }
    }

    private resolveColor(color: string | undefined): string {
        if (color) {
            return `color-mix(in srgb, ${color} 22%, transparent)`;
        }
        return "color-mix(in srgb, currentColor 22%, transparent)";
    }

    private readDuration(element: HTMLElement, view: Window): number {
        const raw = view
            .getComputedStyle(element)
            .getPropertyValue("--ds-motion-duration-normal")
            .trim();
        if (raw.endsWith("ms")) {
            const value = Number.parseFloat(raw);
            return Number.isFinite(value) ? value : 200;
        }
        if (raw.endsWith("s")) {
            const value = Number.parseFloat(raw);
            return Number.isFinite(value) ? value * 1000 : 200;
        }
        return 200;
    }

    private isDisabledHost(element: HTMLElement): boolean {
        if (
            element.hasAttribute("disabled") ||
            element.getAttribute("aria-disabled") === "true"
        ) {
            return true;
        }
        return element.matches(":disabled");
    }
}
