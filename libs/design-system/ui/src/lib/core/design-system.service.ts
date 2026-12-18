import { DOCUMENT } from "@angular/common";
import { Injectable, inject, isDevMode, signal } from "@angular/core";
import {
    DS_DEFAULT_ICONS,
    DS_FALLBACK_ICON_NAME,
    DsIconDefinition,
    DsIconRegistry,
} from "@design-system/icons";
import {
    DS_DEFAULT_DENSITY_SCALES,
    DS_DEFAULT_THEME_ID,
    DsDeepPartial,
    DsDensity,
    DsDensityScales,
    DsDensityTokens,
    DsThemeId,
    DsThemeTokens,
    generateDesignSystemCss,
    getDsTheme,
} from "@design-system/tokens";
import { DsDesignSystemConfig } from "./design-system.config";

const STYLE_ELEMENT_ID = "ds-design-system-tokens";
const DENSITY_ATTRIBUTE = "data-ds-density";
const THEME_ATTRIBUTE = "data-ds-theme";

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeDeep<T>(base: T, override: DsDeepPartial<T> | undefined): T {
    if (override === undefined || override === null) {
        return base;
    }

    if (!isPlainObject(base) || !isPlainObject(override)) {
        return override as T;
    }

    const result: Record<string, unknown> = { ...base };

    for (const [key, value] of Object.entries(override)) {
        if (value === undefined) {
            continue;
        }

        const current = base[key];
        result[key] =
            isPlainObject(current) && isPlainObject(value)
                ? mergeDeep(current, value)
                : value;
    }

    return result as T;
}

/**
 * Runtime owner of the design system tokens.
 * Baseline tokens and every named token library are shipped as static CSS
 * from `@design-system/tokens/tokens.css`.
 * The service only injects override styles when an application customizes tokens
 * or density scales, so themes render without waiting for JavaScript.
 */
@Injectable({ providedIn: "root" })
export class DsDesignSystemService {
    private readonly document = inject(DOCUMENT);
    private readonly warnedIcons = new Set<string>();

    private readonly themeState = signal<DsThemeId>(DS_DEFAULT_THEME_ID);
    private readonly tokensState = signal<DsThemeTokens>(
        getDsTheme(DS_DEFAULT_THEME_ID).tokens,
    );
    private readonly densityScalesState = signal<DsDensityScales>(
        DS_DEFAULT_DENSITY_SCALES,
    );
    private readonly iconsState = signal<DsIconRegistry>(DS_DEFAULT_ICONS);
    private readonly densityState = signal<DsDensity>("md");
    private styleElement: HTMLStyleElement | null = null;
    private stylesApplied = false;

    readonly theme = this.themeState.asReadonly();
    readonly tokens = this.tokensState.asReadonly();
    readonly densityScales = this.densityScalesState.asReadonly();
    readonly icons = this.iconsState.asReadonly();
    readonly density = this.densityState.asReadonly();

    constructor() {
        this.applyRootDensity();
        this.applyRootTheme();
    }

    configure(config: DsDesignSystemConfig = {}): void {
        const theme = getDsTheme(config.theme ?? DS_DEFAULT_THEME_ID);
        this.themeState.set(theme.id as DsThemeId);
        this.tokensState.set(
            config.tokens
                ? mergeDeep(theme.tokens, config.tokens)
                : theme.tokens,
        );

        const scales: DsDensityScales = {
            sm: mergeDeep(theme.densityScales.sm, config.densityScales?.sm),
            md: mergeDeep(theme.densityScales.md, config.densityScales?.md),
            lg: mergeDeep(theme.densityScales.lg, config.densityScales?.lg),
        };
        this.densityScalesState.set(scales);

        if (config.icons) {
            this.iconsState.set({ ...DS_DEFAULT_ICONS, ...config.icons });
        } else {
            this.iconsState.set(DS_DEFAULT_ICONS);
        }

        this.setDensity(config.density ?? "md");
        this.applyRootTheme();

        if (config.tokens || config.densityScales) {
            this.applyStyles();
        } else {
            this.clearStyleOverrides();
        }
    }

    setDensity(density: DsDensity): void {
        this.densityState.set(density);
        this.applyRootDensity();
    }

    /**
     * Switches the active token library and clears runtime token and density overrides.
     */
    setTheme(themeId: DsThemeId): void {
        const theme = getDsTheme(themeId);
        this.themeState.set(theme.id as DsThemeId);
        this.tokensState.set(theme.tokens);
        this.densityScalesState.set(theme.densityScales);
        this.applyRootTheme();
        this.clearStyleOverrides();
    }

    setThemeTokens(overrides: DsDeepPartial<DsThemeTokens>): void {
        this.tokensState.set(mergeDeep(this.tokensState(), overrides));
        this.applyStyles();
    }

    setDensityScale(
        density: DsDensity,
        overrides: Partial<DsDensityTokens>,
    ): void {
        const current = this.densityScalesState();
        this.densityScalesState.set({
            ...current,
            [density]: { ...current[density], ...overrides },
        });
        this.applyStyles();
    }

    registerIcons(icons: DsIconRegistry): void {
        this.iconsState.update((current) => ({ ...current, ...icons }));
    }

    reset(): void {
        this.configure();
    }

    getIcon(name: string): DsIconDefinition | null {
        const icons = this.iconsState();
        const icon = icons[name];
        if (icon) {
            return icon;
        }
        if (isDevMode() && !this.warnedIcons.has(name)) {
            this.warnedIcons.add(name);
            console.warn(
                `[design-system] Unknown icon "${name}". Register it through provideDesignSystem({ icons }) or DsDesignSystemService.registerIcons().`,
            );
        }
        return icons[DS_FALLBACK_ICON_NAME] ?? null;
    }

    private applyRootDensity(): void {
        const root = this.document.documentElement;
        if (root) {
            root.setAttribute(DENSITY_ATTRIBUTE, this.densityState());
        }
    }

    private applyRootTheme(): void {
        const root = this.document.documentElement;
        if (root) {
            root.setAttribute(THEME_ATTRIBUTE, this.themeState());
        }
    }

    private applyStyles(): void {
        const css = generateDesignSystemCss(
            this.tokensState(),
            this.densityScalesState(),
        );

        const head = this.document.head;
        if (!head) {
            return;
        }

        if (!this.styleElement) {
            const existing = this.document.getElementById(STYLE_ELEMENT_ID);
            this.styleElement =
                existing && existing.tagName === "STYLE"
                    ? (existing as HTMLStyleElement)
                    : this.document.createElement("style");
            if (!this.styleElement.id) {
                this.styleElement.id = STYLE_ELEMENT_ID;
            }
            if (!this.styleElement.isConnected) {
                head.appendChild(this.styleElement);
            }
        }

        if (this.stylesApplied && this.styleElement.textContent === css) {
            return;
        }

        this.styleElement.textContent = css;
        this.stylesApplied = true;
    }

    private clearStyleOverrides(): void {
        if (this.styleElement) {
            this.styleElement.remove();
            this.styleElement = null;
        }
        this.stylesApplied = false;
    }
}
