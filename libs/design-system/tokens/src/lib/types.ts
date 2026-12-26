export type DsSize = "sm" | "md" | "lg";

export type DsDensity = DsSize;

export type DsColorScheme = "light" | "dark";

export type DsIconSize = "xs" | "sm" | "md" | "lg" | "xl";

export type DsDeepPartial<T> = {
    [K in keyof T]?: T[K] extends object ? DsDeepPartial<T[K]> : T[K];
};

export type DsAccentTokens = Record<string, string>;

export interface DsColorTokens {
    primary: string;
    primaryHover: string;
    primaryActive: string;
    primarySubtle: string;
    primaryBorder: string;
    onPrimary: string;
    accent: string;
    accentSubtle: string;
    surface: string;
    surfaceRaised: string;
    surfaceSunken: string;
    surfaceMuted: string;
    background: string;
    border: string;
    borderStrong: string;
    text: string;
    textMuted: string;
    textSubtle: string;
    textInverse: string;
    success: string;
    successSubtle: string;
    successBorder: string;
    warning: string;
    warningSubtle: string;
    warningBorder: string;
    danger: string;
    dangerHover: string;
    dangerSubtle: string;
    dangerBorder: string;
    info: string;
    infoSubtle: string;
    infoBorder: string;
    focusRing: string;
    overlay: string;
}

export interface DsTypographyTokens {
    fontFamily: string;
    fontFamilyMono: string;
    fontWeightRegular: number;
    fontWeightMedium: number;
    fontWeightSemibold: number;
    fontWeightBold: number;
    lineHeightTight: number;
    lineHeightNormal: number;
    letterSpacingTight: string;
    letterSpacingWide: string;
}

export interface DsRadiusTokens {
    none: string;
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    full: string;
}

export interface DsShadowTokens {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    focus: string;
}

export interface DsMotionTokens {
    durationFast: string;
    durationNormal: string;
    easingStandard: string;
}

export interface DsZIndexTokens {
    dropdown: number;
    overlay: number;
    modal: number;
    toast: number;
}

export interface DsThemeTokens {
    colors: DsColorTokens;
    accents: DsAccentTokens;
    typography: DsTypographyTokens;
    radius: DsRadiusTokens;
    shadow: DsShadowTokens;
    motion: DsMotionTokens;
    zIndex: DsZIndexTokens;
}

export interface DsDensityTokens {
    /** The base component size for this density: 16px, 24px, or 32px. */
    sizeBase: string;
    controlHeight: string;
    controlPaddingX: string;
    controlPaddingY: string;
    fontSizeXs: string;
    fontSizeSm: string;
    fontSizeMd: string;
    fontSizeLg: string;
    fontSizeXl: string;
    fontSize2xl: string;
    space1: string;
    space2: string;
    space3: string;
    space4: string;
    space5: string;
    space6: string;
    space7: string;
    space8: string;
    iconSizeXs: string;
    iconSizeSm: string;
    iconSizeMd: string;
    iconSizeLg: string;
    iconSizeXl: string;
    cardPadding: string;
    tabBarHeight: string;
    /** Shared thickness for accent lines and similar indicators. */
    accentWidth: string;
    /** Minimum hit area for interactive controls on coarse pointers. */
    touchTargetMin: string;
    /** Minimum font size for text-entry controls to avoid mobile auto-zoom. */
    formFontSizeMin: string;
}

export type DsDensityScales = Record<DsDensity, DsDensityTokens>;

export interface DsThemeDefinition {
    readonly id: string;
    readonly label: string;
    readonly description: string;
    readonly tokens: DsThemeTokens;
    readonly darkTokens: DsThemeTokens;
    readonly densityScales: DsDensityScales;
}
