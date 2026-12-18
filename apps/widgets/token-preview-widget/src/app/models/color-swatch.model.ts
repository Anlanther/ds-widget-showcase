import type {
    DsColorTokens,
    DsRadiusTokens,
    DsShadowTokens,
} from "@design-system/ui";

export interface ColorSwatch {
    readonly key: keyof DsColorTokens;
    readonly label: string;
    readonly cssVar: string;
}

export interface TokenPreviewWidgetState {
    readonly swatches: readonly ColorSwatch[];
    readonly radiusKeys: readonly (keyof DsRadiusTokens)[];
    readonly shadowKeys: readonly (keyof DsShadowTokens)[];
}
