import { Component, computed, inject, input } from "@angular/core";
import { SharedStateService } from "@shared-state/shared-state";
import type { WidgetActionHandler } from "@shared-state/shared-state";
import {
    DsBadge,
    DsBadgeVariant,
    DsCard,
    DsCardFooter,
    DsCardHeaderAction,
    DsCardIconTone,
    DsDesignSystemService,
    getDsTheme,
} from "@design-system/ui";
import { DsDivider } from "@design-system/layout";
import { DEFAULT_TOKEN_PREVIEW_STATE } from "../constants/token-preview.constants";
import type { TokenPreviewState } from "../models/color-swatch.model";

@Component({
    selector: "app-token-preview",
    imports: [DsCard, DsCardFooter, DsCardHeaderAction, DsBadge, DsDivider],
    templateUrl: "./token-preview.html",
    styleUrl: "./token-preview.scss",
})
export class TokenPreview {
    private readonly designSystem = inject(DsDesignSystemService);
    private readonly showcaseState = inject(SharedStateService);

    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly widgetId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly onAction = input<WidgetActionHandler | undefined>(undefined);

    private readonly hostState =
        this.showcaseState.selectWidgetState<TokenPreviewState>(
            this.widgetId,
            this.workspaceId,
        );
    private readonly previewState = computed(
        () => this.hostState() ?? DEFAULT_TOKEN_PREVIEW_STATE,
        { debugName: "tokenPreview.previewState" },
    );

    protected readonly activeTheme = computed(
        () => getDsTheme(this.designSystem.theme()),
        { debugName: "tokenPreview.activeTheme" },
    );
    protected readonly colorSwatches = computed(
        () => {
            const colors = this.designSystem.tokens().colors;
            return this.previewState().swatches.map((swatch) => ({
                ...swatch,
                value: colors[swatch.key],
            }));
        },
        { debugName: "tokenPreview.colorSwatches" },
    );
    protected readonly typography = computed(
        () => this.designSystem.tokens().typography,
        { debugName: "tokenPreview.typography" },
    );
    protected readonly radii = computed(
        () => {
            const radius = this.designSystem.tokens().radius;
            return this.previewState().radiusKeys.map((key) => ({
                key,
                cssVar: `var(--ds-radius-${key})`,
                value: radius[key],
            }));
        },
        { debugName: "tokenPreview.radii" },
    );
    protected readonly shadows = computed(
        () => {
            const shadow = this.designSystem.tokens().shadow;
            return this.previewState().shadowKeys.map((key) => ({
                key,
                cssVar: `var(--ds-shadow-${key})`,
                value: shadow[key],
            }));
        },
        { debugName: "tokenPreview.shadows" },
    );
    protected readonly motion = computed(
        () => this.designSystem.tokens().motion,
        { debugName: "tokenPreview.motion" },
    );
}
