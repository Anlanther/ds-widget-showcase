import type { DsRadiusTokens, DsShadowTokens } from "@design-system/ui";

export type SurfaceToken =
    | "surface"
    | "surfaceRaised"
    | "surfaceSunken"
    | "surfaceMuted";

export type RadiusToken = Exclude<keyof DsRadiusTokens, "none" | "full">;
export type ShadowToken = Exclude<keyof DsShadowTokens, "focus">;

export interface SurfaceLabWidgetState {
    readonly surface: SurfaceToken;
    readonly radius: RadiusToken;
    readonly elevation: ShadowToken;
    readonly showBorder: boolean;
}

export type SurfaceLabState = SurfaceLabWidgetState;

export const DEFAULT_SURFACE_LAB_WIDGET_STATE: SurfaceLabWidgetState = {
    surface: "surface",
    radius: "md",
    elevation: "sm",
    showBorder: true,
};

export function isSurfaceToken(value: string | null): value is SurfaceToken {
    return (
        value === "surface" ||
        value === "surfaceRaised" ||
        value === "surfaceSunken" ||
        value === "surfaceMuted"
    );
}

export function isRadiusToken(value: string): value is RadiusToken {
    return (
        value === "xs" ||
        value === "sm" ||
        value === "md" ||
        value === "lg" ||
        value === "xl"
    );
}

export function isShadowToken(value: string): value is ShadowToken {
    return value === "xs" || value === "sm" || value === "md" || value === "lg";
}
