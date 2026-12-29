import {
    Component,
    computed,
    contentChild,
    Directive,
    input,
    output,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { DsBadgeVariant } from "../badge/badge";
import {
    DsHeader,
    DsHeaderAction,
    type DsHeaderIconPosition,
} from "../header/header";

export type DsCardVariant = "default" | "outlined" | "elevated" | "filled";
export type DsCardPadding = "none" | "sm" | "md" | "lg";
export type DsCardSizing = "content" | "fill";
export type DsCardIconTone = DsBadgeVariant;
export type DsCardIconPosition = DsHeaderIconPosition;

const ACCENT_TONE_KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const NEUTRAL_ACCENT_TONE = "neutral";
const NEUTRAL_ACCENT_CSS = `var(--ds-accent-color-${NEUTRAL_ACCENT_TONE}, var(--ds-color-border-strong))`;

function resolveAccentCss(tone: string | undefined): string | null {
    if (tone === undefined) {
        return null;
    }
    const key = tone.trim().toLowerCase();
    if (key.length === 0) {
        return null;
    }
    if (!ACCENT_TONE_KEY.test(key)) {
        return NEUTRAL_ACCENT_CSS;
    }
    if (key === NEUTRAL_ACCENT_TONE) {
        return NEUTRAL_ACCENT_CSS;
    }
    return `var(--ds-accent-color-${key}, ${NEUTRAL_ACCENT_CSS})`;
}

@Directive({
    selector: "[dsCardFooter]",
})
export class DsCardFooter {}

@Directive({
    selector: "[dsCardHeaderAction]",
})
export class DsCardHeaderAction {}

@Component({
    selector: "ds-card",
    imports: [DsHeader, DsHeaderAction],
    templateUrl: "./card.html",
    styleUrl: "./card.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
        "[attr.data-sizing]": "sizing()",
        "[style.--ds-card-inset]": "paddingCss()",
    },
})
export class DsCard {
    private readonly footer = contentChild(DsCardFooter);
    private readonly headerAction = contentChild(DsCardHeaderAction);

    readonly variant = input<DsCardVariant>("default");
    readonly size = input<DsSize | undefined>(undefined);
    readonly padding = input<DsCardPadding>("md");
    readonly sizing = input<DsCardSizing>("content");
    readonly heading = input<string | undefined>(undefined);
    readonly subheading = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly iconPosition = input<DsCardIconPosition>("start");
    readonly accentTone = input<string | undefined>(undefined);
    readonly interactive = input<boolean>(false);
    readonly selected = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly ariaLabel = input<string | undefined>(undefined);

    readonly cardClick = output<Event>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly hasHeader = computed(() =>
        Boolean(
            this.heading() ||
            this.subheading() ||
            this.icon() ||
            this.headerAction(),
        ),
    );

    protected readonly paddingCss = computed(() => {
        switch (this.padding()) {
            case "none":
                return "0px";
            case "sm":
                return "var(--ds-space-3)";
            case "lg":
                return "var(--ds-space-6)";
            default:
                return null;
        }
    });

    protected readonly accentCss = computed(
        () => resolveAccentCss(this.accentTone()),
        { debugName: "card.accentCss" },
    );

    protected onActivate(event: Event): void {
        if (!this.interactive() || this.disabled()) {
            return;
        }
        this.cardClick.emit(event);
    }
}
