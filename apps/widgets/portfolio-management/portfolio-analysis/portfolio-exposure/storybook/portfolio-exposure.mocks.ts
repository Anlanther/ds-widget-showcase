import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import { fn } from "storybook/test";
import PORTFOLIO_EXPOSURE_WIDGET_METADATA from "../src/app/constants/portfolio-exposure.metadata";

export const PORTFOLIO_EXPOSURE_STORY_PRESETS = {
    desktop: { frameWidth: 480, frameHeight: 440 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export const portfolioExposureHostAction = fn().mockName(
    "portfolio-exposure.host.onAction",
);

export function createPortfolioExposureStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(
        PORTFOLIO_EXPOSURE_WIDGET_METADATA,
        overrides,
    );
}
