import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import CORE_DOC_VIEWER_WIDGET_METADATA from "../../src/app/constants/core-doc-viewer.metadata";

export const CORE_DOC_VIEWER_STORY_PRESETS = {
    desktop: { frameWidth: 960, frameHeight: 720 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

export function createCoreDocViewerStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(
        CORE_DOC_VIEWER_WIDGET_METADATA,
        overrides,
    );
}
