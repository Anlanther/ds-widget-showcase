import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    TemplateRef,
    computed,
    effect,
    inject,
    input,
    output,
    viewChild,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import {
    DsButton,
    DsDefinitionItem,
    DsDefinitionList,
    DsIcon,
    DsMediaQueryService,
} from "@design-system/ui";
import { DsHoverCard, DsHoverCardPlacement } from "../hover-card/hover-card";
import type {
    DsCitationMetaItem,
    DsCitationPreview,
    DsCitationPreviewContext,
} from "./citation-chip.types";

/** Interactive citation chip with an optional marker, icon, and rich preview. */
@Component({
    selector: "ds-citation-chip",
    imports: [
        NgTemplateOutlet,
        DsButton,
        DsDefinitionItem,
        DsDefinitionList,
        DsIcon,
        DsHoverCard,
    ],
    templateUrl: "./citation-chip.html",
    styleUrl: "./citation-chip.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsCitationChip {
    private readonly mediaQueries = inject(DsMediaQueryService);
    private readonly hoverCard = viewChild(DsHoverCard);
    private readonly coarsePointer =
        this.mediaQueries.matches("(pointer: coarse)");

    /** Citation chip label. */
    readonly label = input.required<string>();
    /** Optional citation marker shown before the icon and label. */
    readonly marker = input<string | number | undefined>(undefined);
    /** Optional icon name. */
    readonly icon = input<string | undefined>(undefined);
    /** Inherits the surrounding density when omitted; set sm, md, or lg to apply a local density scale. */
    readonly size = input<DsSize | undefined>(undefined);
    /** Disables interaction with the component. */
    readonly disabled = input<boolean>(false);
    /** Optional accessible name; otherwise derived from the marker and label. */
    readonly ariaLabel = input<string | undefined>(undefined);
    /** Structured preview data for the default preview layout. */
    readonly preview = input<DsCitationPreview | undefined>(undefined);
    /** Optional custom preview template. */
    readonly previewTemplate = input<
        TemplateRef<DsCitationPreviewContext> | undefined
    >(undefined);
    /** Preferred preview placement; default bottom-start. */
    readonly placement = input<DsHoverCardPlacement>("bottom-start");
    /** Delay in milliseconds before showing the preview. */
    readonly showDelay = input<number>(200);
    /** Delay in milliseconds before hiding the preview. */
    readonly hideDelay = input<number>(120);
    /** Keeps the preview open after pointer leave or blur until dismissed. */
    readonly linger = input<boolean>(false);
    /** Optional preview panel width. */
    readonly previewWidth = input<string | undefined>(undefined);
    /** Optional preview panel max height. */
    readonly previewMaxHeight = input<string | undefined>(undefined);
    /** Optional accessible preview name; defaults to the chip label preview. */
    readonly previewLabel = input<string | undefined>(undefined);
    /** Label of the explicit touch preview action. */
    readonly openLabel = input<string>("Open");

    readonly activated = output<Event>();

    protected readonly hasPreview = computed(() =>
        Boolean(this.preview() || this.previewTemplate()),
    );
    protected readonly markerText = computed(() => {
        const marker = this.marker();
        if (marker === undefined || marker === null) {
            return "";
        }
        return `${marker}`.trim();
    });
    protected readonly previewContext = computed<DsCitationPreviewContext>(
        () => ({ $implicit: this.preview() }),
    );
    protected readonly resolvedAriaLabel = computed(() => {
        if (this.ariaLabel()) {
            return this.ariaLabel();
        }
        const marker = this.markerText();
        if (marker) {
            return `Citation ${marker}: ${this.label()}`;
        }
        return this.label();
    });
    protected readonly resolvedPreviewLabel = computed(
        () => this.previewLabel() ?? `${this.label()} preview`,
    );
    protected readonly previewIcon = computed(
        () => this.preview()?.icon ?? this.icon(),
    );
    protected readonly previewTitle = computed(
        () => this.preview()?.title ?? this.label(),
    );
    protected readonly previewKind = computed(() => this.preview()?.kind);
    protected readonly previewText = computed(
        () => this.preview()?.snippet ?? this.preview()?.description,
    );
    protected readonly previewMetadata = computed<
        readonly DsCitationMetaItem[]
    >(() => this.preview()?.metadata ?? []);

    constructor() {
        effect(() => {
            if (this.disabled()) {
                this.hoverCard()?.closePreview("disabled");
            }
        });
    }

    protected onTriggerClick(event: MouseEvent): void {
        if (this.disabled()) {
            return;
        }
        if (
            this.coarsePointer() &&
            this.hasPreview() &&
            !this.hoverCard()?.isOpen()
        ) {
            this.hoverCard()?.openPreview(true);
            return;
        }
        this.hoverCard()?.closePreview("action");
        this.activated.emit(event);
    }

    protected onOpenFromPreview(event: MouseEvent): void {
        this.hoverCard()?.closePreview("action");
        this.activated.emit(event);
    }
}
