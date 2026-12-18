import { Component, computed, inject, input } from "@angular/core";
import type { WidgetActionHandler } from "@showcase/state";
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
import {
    COLOR_SWATCHES,
    RADIUS_KEYS,
    SHADOW_KEYS,
} from "../constants/token-preview.constants";

@Component({
    selector: "app-token-preview-widget",
    imports: [DsCard, DsCardFooter, DsCardHeaderAction, DsBadge, DsDivider],
    templateUrl: "./token-preview-widget.html",
    styleUrl: "./token-preview-widget.scss",
})
export class TokenPreviewWidget {
    private readonly designSystem = inject(DsDesignSystemService);

    readonly title = input.required<string>();
    readonly subtitle = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly iconTone = input<DsCardIconTone>("primary");
    readonly badge = input<string | undefined>(undefined);
    readonly badgeVariant = input<DsBadgeVariant>("neutral");
    readonly widgetId = input.required<string>();
    readonly workspaceId = input.required<string>();
    readonly onAction = input<WidgetActionHandler | undefined>(undefined);

    protected readonly activeTheme = computed(() =>
        getDsTheme(this.designSystem.theme()),
    );
    protected readonly colorSwatches = computed(() => {
        const colors = this.designSystem.tokens().colors;
        return COLOR_SWATCHES.map((swatch) => ({
            ...swatch,
            value: colors[swatch.key],
        }));
    });
    protected readonly typography = computed(
        () => this.designSystem.tokens().typography,
    );
    protected readonly radii = computed(() => {
        const radius = this.designSystem.tokens().radius;
        return RADIUS_KEYS.map((key) => ({
            key,
            cssVar: `var(--ds-radius-${key})`,
            value: radius[key],
        }));
    });
    protected readonly shadows = computed(() => {
        const shadow = this.designSystem.tokens().shadow;
        return SHADOW_KEYS.map((key) => ({
            key,
            cssVar: `var(--ds-shadow-${key})`,
            value: shadow[key],
        }));
    });
    protected readonly motion = computed(
        () => this.designSystem.tokens().motion,
    );
}
