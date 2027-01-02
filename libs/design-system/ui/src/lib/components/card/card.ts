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
    type DsHeaderLevel,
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

/** Marks projected content as the card footer. */
@Directive({
    selector: "[dsCardFooter]",
})
export class DsCardFooter {}

/** Marks projected content as the card header action. */
@Directive({
    selector: "[dsCardHeaderAction]",
})
export class DsCardHeaderAction {}

/** Surface container for grouped content with header, action, and footer slots. */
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

    /** Card surface variant. */
    readonly variant = input<DsCardVariant>("default");
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Card padding step mapped to density spacing tokens. */
    readonly padding = input<DsCardPadding>("md");
    /** Card sizing mode; fill stretches to the container height and pins the footer. */
    readonly sizing = input<DsCardSizing>("content");
    /** Visible heading text. */
    readonly heading = input<string | undefined>(undefined);
    /** Heading level from 1 through 6 that selects the heading element. */
    readonly headingLevel = input<DsHeaderLevel>(2);
    /** Secondary header text. */
    readonly subheading = input<string | undefined>(undefined);
    /** Icon registry key. */
    readonly icon = input<string | undefined>(undefined);
    /** Tone of the header icon tile. */
    readonly iconTone = input<DsCardIconTone>("primary");
    /** Places the header icon tile before or after the titles and action. */
    readonly iconPosition = input<DsCardIconPosition>("start");
    /** Optional accent palette key for the top accent line; unknown or unsafe keys resolve to neutral. */
    readonly accentTone = input<string | undefined>(undefined);
    /** Renders an accessible primary action overlay over the card. */
    readonly interactive = input<boolean>(false);
    /** Shows the selected border and ring treatment. */
    readonly selected = input<boolean>(false);
    /** Disables the primary action and dims the card. */
    readonly disabled = input<boolean>(false);
    /** Accessible label for the primary action button; falls back to heading. */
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
