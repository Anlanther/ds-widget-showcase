import { DsRadiusTokens, DsShadowTokens } from "@design-system/ui";
import { ColorSwatch } from "../models/color-swatch.model";

export const COLOR_SWATCHES: readonly ColorSwatch[] = [
    { key: "primary", label: "Primary", cssVar: "var(--ds-color-primary)" },
    { key: "accent", label: "Accent", cssVar: "var(--ds-color-accent)" },
    { key: "success", label: "Success", cssVar: "var(--ds-color-success)" },
    { key: "warning", label: "Warning", cssVar: "var(--ds-color-warning)" },
    { key: "danger", label: "Danger", cssVar: "var(--ds-color-danger)" },
    { key: "info", label: "Info", cssVar: "var(--ds-color-info)" },
    { key: "surface", label: "Surface", cssVar: "var(--ds-color-surface)" },
    {
        key: "surfaceSunken",
        label: "Sunken",
        cssVar: "var(--ds-color-surface-sunken)",
    },
    { key: "border", label: "Border", cssVar: "var(--ds-color-border)" },
    { key: "text", label: "Text", cssVar: "var(--ds-color-text)" },
];

export const RADIUS_KEYS: readonly (keyof DsRadiusTokens)[] = [
    "xs",
    "sm",
    "md",
    "lg",
    "xl",
    "full",
];

export const SHADOW_KEYS: readonly (keyof DsShadowTokens)[] = [
    "xs",
    "sm",
    "md",
    "lg",
];
