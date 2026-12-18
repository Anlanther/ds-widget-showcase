import { DsRadioOption } from "@design-system/forms";
import {
    RadiusToken,
    ShadowToken,
    SurfaceLabState,
    SurfaceLabWidgetState,
    SurfaceToken,
} from "../models/surface-token.model";

export const DEFAULT_SURFACE_LAB_WIDGET_STATE: SurfaceLabWidgetState = {
    surface: "surface",
    radius: "md",
    elevation: "sm",
    showBorder: true,
};

export const SURFACE_LAB_DEFAULTS: SurfaceLabState =
    DEFAULT_SURFACE_LAB_WIDGET_STATE;

export const SURFACE_CSS_VARS: Readonly<Record<SurfaceToken, string>> = {
    surface: "var(--ds-color-surface)",
    surfaceRaised: "var(--ds-color-surface-raised)",
    surfaceSunken: "var(--ds-color-surface-sunken)",
    surfaceMuted: "var(--ds-color-surface-muted)",
};

export const SURFACE_OPTIONS: readonly DsRadioOption[] = [
    {
        value: "surface",
        label: "Surface",
        description: "Default card and panel background",
    },
    {
        value: "surfaceRaised",
        label: "Raised",
        description: "Foreground layer above the page",
    },
    {
        value: "surfaceSunken",
        label: "Sunken",
        description: "Inset or grouped area",
    },
    {
        value: "surfaceMuted",
        label: "Muted",
        description: "Low emphasis background",
    },
];

export const RADIUS_TOKENS: readonly RadiusToken[] = [
    "xs",
    "sm",
    "md",
    "lg",
    "xl",
];

export const SHADOW_TOKENS: readonly ShadowToken[] = ["xs", "sm", "md", "lg"];
