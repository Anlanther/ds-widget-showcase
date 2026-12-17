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
    DS_DEFAULT_THEME_TOKENS,
    DsDeepPartial,
    DsDensity,
    DsDensityScales,
    DsDensityTokens,
    DsThemeTokens,
    generateDesignSystemCss,
} from "@design-system/tokens";
import { DsDesignSystemConfig } from "./design-system.config";

const STYLE_ELEMENT_ID = "ds-design-system-tokens";
const DENSITY_ATTRIBUTE = "data-ds-density";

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
 * Baseline tokens are shipped as static CSS from `@design-system/tokens/tokens.css`.
 * The service only injects override styles when an application customizes tokens
 * or density scales, so the default theme renders without waiting for JavaScript.
 */
@Injectable({ providedIn: "root" })
export class DsDesignSystemService {
    private readonly document = inject(DOCUMENT);
    private readonly warnedIcons = new Set<string>();

    private readonly tokensState = signal<DsThemeTokens>(
        DS_DEFAULT_THEME_TOKENS,
    );
    private readonly densityScalesState = signal<DsDensityScales>(
        DS_DEFAULT_DENSITY_SCALES,
    );
    private readonly iconsState = signal<DsIconRegistry>(DS_DEFAULT_ICONS);
    private readonly densityState = signal<DsDensity>("md");
    private styleElement: HTMLStyleElement | null = null;
    private stylesApplied = false;

    readonly tokens = this.tokensState.asReadonly();
    readonly densityScales = this.densityScalesState.asReadonly();
    readonly icons = this.iconsState.asReadonly();
    readonly density = this.densityState.asReadonly();

    constructor() {
        this.applyRootDensity();
    }

    configure(config: DsDesignSystemConfig = {}): void {
        this.tokensState.set(
            config.tokens
                ? mergeDeep(DS_DEFAULT_THEME_TOKENS, config.tokens)
                : DS_DEFAULT_THEME_TOKENS,
        );

        const scales: DsDensityScales = {
            sm: mergeDeep(
                DS_DEFAULT_DENSITY_SCALES.sm,
                config.densityScales?.sm,
            ),
            md: mergeDeep(
                DS_DEFAULT_DENSITY_SCALES.md,
                config.densityScales?.md,
            ),
            lg: mergeDeep(
                DS_DEFAULT_DENSITY_SCALES.lg,
                config.densityScales?.lg,
            ),
        };
        this.densityScalesState.set(scales);

        if (config.icons) {
            this.iconsState.set({ ...DS_DEFAULT_ICONS, ...config.icons });
        } else {
            this.iconsState.set(DS_DEFAULT_ICONS);
        }

        this.setDensity(config.density ?? "md");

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
