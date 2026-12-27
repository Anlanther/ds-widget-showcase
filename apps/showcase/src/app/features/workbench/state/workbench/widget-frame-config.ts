import {
    DEFAULT_WIDGET_FRAME_CONFIG,
    type WidgetFrameConfig,
} from "@shared-state/shared-state";

export type ResolvedWidgetFrameConfig = Required<WidgetFrameConfig>;

export function resolveWidgetFrameConfig(
    placement: WidgetFrameConfig | undefined,
    metadata: WidgetFrameConfig | undefined,
): ResolvedWidgetFrameConfig {
    return {
        hideHeader:
            placement?.hideHeader ??
            metadata?.hideHeader ??
            DEFAULT_WIDGET_FRAME_CONFIG.hideHeader,
        transparentBackground:
            placement?.transparentBackground ??
            metadata?.transparentBackground ??
            DEFAULT_WIDGET_FRAME_CONFIG.transparentBackground,
    };
}

export function widgetFrameOverride(
    config: ResolvedWidgetFrameConfig,
    metadata: WidgetFrameConfig | undefined,
): WidgetFrameConfig | undefined {
    const defaults = resolveWidgetFrameConfig(undefined, metadata);
    const override: WidgetFrameConfig = {
        ...(config.hideHeader !== defaults.hideHeader
            ? { hideHeader: config.hideHeader }
            : {}),
        ...(config.transparentBackground !== defaults.transparentBackground
            ? { transparentBackground: config.transparentBackground }
            : {}),
    };
    return Object.keys(override).length > 0 ? override : undefined;
}
