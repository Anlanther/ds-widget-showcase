import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import { fn } from "storybook/test";
import CREDIT_RATINGS_WIDGET_METADATA from "../src/app/constants/credit-ratings.metadata";

export const CREDIT_RATINGS_STORY_PRESETS = {
    desktop: { frameWidth: 480, frameHeight: 420 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export const creditRatingsHostAction = fn().mockName(
    "credit-ratings.host.onAction",
);

export function createCreditRatingsStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(
        CREDIT_RATINGS_WIDGET_METADATA,
        overrides,
    );
}
