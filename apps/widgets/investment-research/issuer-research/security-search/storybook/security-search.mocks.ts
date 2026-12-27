import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import { fn } from "storybook/test";
import SECURITY_SEARCH_WIDGET_METADATA from "../src/app/constants/security-search.metadata";

export const SECURITY_SEARCH_STORY_PRESETS = {
    desktop: { frameWidth: 480, frameHeight: 480 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export const securitySearchHostAction = fn().mockName(
    "security-search.host.onAction",
);

export function createSecuritySearchStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(
        SECURITY_SEARCH_WIDGET_METADATA,
        overrides,
    );
}
