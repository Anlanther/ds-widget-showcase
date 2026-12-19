import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
} from "@angular/core";
import { SharedStateService } from "@shared-state/shared-state";
import type { WidgetActionHandler } from "@shared-state/shared-state";
import {
    DsBadge,
    DsBadgeVariant,
    DsButton,
    DsCard,
    DsCardFooter,
    DsCardHeaderAction,
    DsCardIconTone,
    DsDesignSystemService,
} from "@design-system/ui";
import {
    DsCheckbox,
    DsRadioGroup,
    DsSelect,
    DsSelectOption,
    DsSelectValue,
} from "@design-system/forms";
import {
    RADIUS_TOKENS,
    SHADOW_TOKENS,
    SURFACE_CSS_VARS,
    SURFACE_LAB_DEFAULTS,
    SURFACE_OPTIONS,
} from "../constants/surface-lab.constants";
import {
    isRadiusToken,
    isShadowToken,
    isSurfaceToken,
    RadiusToken,
    ShadowToken,
    SurfaceLabState,
    SurfaceToken,
} from "../models/surface-token.model";

@Component({
    selector: "app-surface-lab",
    imports: [
        DsCard,
        DsCardFooter,
        DsCardHeaderAction,
        DsBadge,
        DsButton,
        DsCheckbox,
        DsRadioGroup,
        DsSelect,
    ],
    templateUrl: "./surface-lab.html",
    styleUrl: "./surface-lab.scss",
})
export class SurfaceLab {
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
        this.showcaseState.selectWidgetState<SurfaceLabState>(
            this.widgetId,
            this.workspaceId,
        );

    protected readonly surface = linkedSignal<
        SurfaceLabState | undefined,
        SurfaceToken
    >({
        source: this.hostState,
        computation: (state) => state?.surface ?? SURFACE_LAB_DEFAULTS.surface,
        debugName: "surfaceLabWidget.surface",
    });
    protected readonly radius = linkedSignal<
        SurfaceLabState | undefined,
        RadiusToken
    >({
        source: this.hostState,
        computation: (state) => state?.radius ?? SURFACE_LAB_DEFAULTS.radius,
        debugName: "surfaceLabWidget.radius",
    });
    protected readonly elevation = linkedSignal<
        SurfaceLabState | undefined,
        ShadowToken
    >({
        source: this.hostState,
        computation: (state) =>
            state?.elevation ?? SURFACE_LAB_DEFAULTS.elevation,
        debugName: "surfaceLabWidget.elevation",
    });
    protected readonly showBorder = linkedSignal<
        SurfaceLabState | undefined,
        boolean
    >({
        source: this.hostState,
        computation: (state) =>
            state?.showBorder ?? SURFACE_LAB_DEFAULTS.showBorder,
        debugName: "surfaceLabWidget.showBorder",
    });

    protected readonly surfaceOptions = SURFACE_OPTIONS;
    protected readonly radiusOptions = computed<readonly DsSelectOption[]>(
        () => {
            const radius = this.designSystem.tokens().radius;
            return RADIUS_TOKENS.map((key) => ({
                value: key,
                label: `${key} - ${radius[key]}`,
            }));
        },
        { debugName: "surfaceLabWidget.radiusOptions" },
    );
    protected readonly elevationOptions = computed<readonly DsSelectOption[]>(
        () =>
            SHADOW_TOKENS.map((key) => ({
                value: key,
                label: `shadow-${key}`,
            })),
        { debugName: "surfaceLabWidget.elevationOptions" },
    );
    protected readonly surfaceCss = computed(
        () => SURFACE_CSS_VARS[this.surface()],
        { debugName: "surfaceLabWidget.surfaceCss" },
    );
    protected readonly radiusCss = computed(
        () => `var(--ds-radius-${this.radius()})`,
        { debugName: "surfaceLabWidget.radiusCss" },
    );
    protected readonly shadowCss = computed(
        () => `var(--ds-shadow-${this.elevation()})`,
        { debugName: "surfaceLabWidget.shadowCss" },
    );
    protected readonly surfaceValue = computed(
        () => this.designSystem.tokens().colors[this.surface()],
        { debugName: "surfaceLabWidget.surfaceValue" },
    );
    protected readonly radiusValue = computed(
        () => this.designSystem.tokens().radius[this.radius()],
        { debugName: "surfaceLabWidget.radiusValue" },
    );
    protected readonly shadowValue = computed(
        () => this.designSystem.tokens().shadow[this.elevation()],
        { debugName: "surfaceLabWidget.shadowValue" },
    );

    protected onSurfaceChange(value: string | null): void {
        if (isSurfaceToken(value)) {
            this.surface.set(value);
        }
    }

    protected onRadiusChange(value: DsSelectValue): void {
        if (typeof value === "string" && isRadiusToken(value)) {
            this.radius.set(value);
        }
    }

    protected onElevationChange(value: DsSelectValue): void {
        if (typeof value === "string" && isShadowToken(value)) {
            this.elevation.set(value);
        }
    }

    protected reset(): void {
        const initial = this.hostState() ?? SURFACE_LAB_DEFAULTS;
        this.surface.set(initial.surface);
        this.radius.set(initial.radius);
        this.elevation.set(initial.elevation);
        this.showBorder.set(initial.showBorder);
    }
}
