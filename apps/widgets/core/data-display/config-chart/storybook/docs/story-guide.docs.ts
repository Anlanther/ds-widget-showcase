import type { StoryGuideEntry } from "@workspace/storybook";

export const STORY_GUIDE: readonly StoryGuideEntry[] = [
    {
        name: "ResizableWidgetFrame",
        description:
            "Metadata defaults with pixel sizing, drag resize, and frame chrome controls.",
    },
    {
        name: "WindowFrame",
        description: "Dialog window chrome around the config chart widget.",
    },
    {
        name: "CompactFrame, Collapsed, Manageable, MobileViewport",
        description:
            "Compact layout, collapsed workspace frame, manage actions, and mobile portrait layout.",
    },
    {
        name: "LoadingWorkspace, LoadingWindow, LoadingPreview",
        description:
            "Frame loading state across workspace, window, and preview variants.",
    },
    {
        name: "LoadingContent",
        description:
            "A broadcast endpoint with a pending config service keeps the loading state visible.",
    },
    {
        name: "MockData",
        description:
            "A broadcast endpoint and fixture config render the chart with Actions spies.",
    },
    {
        name: "ErrorWorkspace, ErrorWindow",
        description:
            "Frame error state with a Retry spy in workspace and window variants.",
    },
    {
        name: "ContentError",
        description:
            "A failing config service shows the danger banner with Retry wired to reload the endpoint.",
    },
];
