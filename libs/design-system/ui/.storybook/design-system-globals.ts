import { Component, effect, inject, input } from "@angular/core";
import {
    componentWrapperDecorator,
    moduleMetadata,
    type Decorator,
    type Preview,
} from "@storybook/angular-vite";
import {
    DS_DEFAULT_THEME_ID,
    DS_DENSITY_SIZE_LABELS,
    DS_THEMES,
    type DsColorScheme,
    type DsDensity,
    DsDesignSystemService,
    type DsThemeId,
    isDsThemeId,
} from "../src/index";

export const DESIGN_SYSTEM_THEME_GLOBAL = "designSystemTheme";
export const DESIGN_SYSTEM_COLOR_SCHEME_GLOBAL = "designSystemColorScheme";
export const DESIGN_SYSTEM_SIZE_GLOBAL = "designSystemSize";

const DEFAULT_COLOR_SCHEME: DsColorScheme = "light";
const DEFAULT_SIZE: DsDensity = "md";
const COLOR_SCHEMES: readonly DsColorScheme[] = ["light", "dark"];
const SIZES: readonly DsDensity[] = ["sm", "md", "lg"];

interface ResolvedDesignSystemGlobals {
    readonly theme: DsThemeId;
    readonly colorScheme: DsColorScheme;
    readonly size: DsDensity;
}

function isColorScheme(value: unknown): value is DsColorScheme {
    return COLOR_SCHEMES.includes(value as DsColorScheme);
}

function isDensity(value: unknown): value is DsDensity {
    return SIZES.includes(value as DsDensity);
}

function resolveGlobals(
    globals: Record<string, unknown>,
): ResolvedDesignSystemGlobals {
    const theme = globals[DESIGN_SYSTEM_THEME_GLOBAL];
    const colorScheme = globals[DESIGN_SYSTEM_COLOR_SCHEME_GLOBAL];
    const size = globals[DESIGN_SYSTEM_SIZE_GLOBAL];
    return {
        theme:
            typeof theme === "string" && isDsThemeId(theme)
                ? theme
                : DS_DEFAULT_THEME_ID,
        colorScheme: isColorScheme(colorScheme)
            ? colorScheme
            : DEFAULT_COLOR_SCHEME,
        size: isDensity(size) ? size : DEFAULT_SIZE,
    };
}

/**
 * Applies the Storybook toolbar globals to the design system service inside
 * each story application, so components, grids, charts, and the widget frame
 * follow theme, color scheme, and size changes.
 */
@Component({
    selector: "sb-design-system-globals",
    template: "<ng-content />",
    styles: [":host { display: contents; }"],
})
export class DesignSystemGlobals {
    readonly dsTheme = input.required<DsThemeId>();
    readonly dsColorScheme = input.required<DsColorScheme>();
    readonly dsSize = input.required<DsDensity>();

    private readonly designSystem = inject(DsDesignSystemService);

    constructor() {
        effect(() => {
            const theme = this.dsTheme();
            const colorScheme = this.dsColorScheme();
            const size = this.dsSize();
            this.designSystem.setTheme(theme);
            this.designSystem.setColorScheme(colorScheme);
            this.designSystem.setDensity(size);
        });
    }
}

export const designSystemGlobalTypes: NonNullable<Preview["globalTypes"]> = {
    [DESIGN_SYSTEM_THEME_GLOBAL]: {
        name: "Theme",
        description:
            "Design system token library applied to every story and docs page.",
        toolbar: {
            icon: "paintbrush",
            title: "Theme",
            dynamicTitle: true,
            items: DS_THEMES.map((theme) => ({
                value: theme.id,
                title: theme.label,
            })),
        },
    },
    [DESIGN_SYSTEM_COLOR_SCHEME_GLOBAL]: {
        name: "Color scheme",
        description: "Light or dark palette of the active token library.",
        toolbar: {
            icon: "contrast",
            title: "Color scheme",
            dynamicTitle: true,
            items: [
                { value: "light", title: "Light", icon: "sun" },
                { value: "dark", title: "Dark", icon: "moon" },
            ],
        },
    },
    [DESIGN_SYSTEM_SIZE_GLOBAL]: {
        name: "Size",
        description:
            "Design system size scale inherited by components that do not set an explicit size.",
        toolbar: {
            icon: "ruler",
            title: "Size",
            dynamicTitle: true,
            items: SIZES.map((size) => ({
                value: size,
                title: `${size.toUpperCase()} (${DS_DENSITY_SIZE_LABELS[size]})`,
            })),
        },
    },
};

export const designSystemInitialGlobals: NonNullable<
    Preview["initialGlobals"]
> = {
    [DESIGN_SYSTEM_THEME_GLOBAL]: DS_DEFAULT_THEME_ID,
    [DESIGN_SYSTEM_COLOR_SCHEME_GLOBAL]: DEFAULT_COLOR_SCHEME,
    [DESIGN_SYSTEM_SIZE_GLOBAL]: DEFAULT_SIZE,
};

export const designSystemModuleMetadata: Decorator = moduleMetadata({
    imports: [DesignSystemGlobals],
});

export const designSystemGlobalsDecorator: Decorator =
    componentWrapperDecorator(DesignSystemGlobals, (context) => {
        const globals = resolveGlobals(
            context.globals as Record<string, unknown>,
        );
        return {
            dsTheme: globals.theme,
            dsColorScheme: globals.colorScheme,
            dsSize: globals.size,
        };
    });
