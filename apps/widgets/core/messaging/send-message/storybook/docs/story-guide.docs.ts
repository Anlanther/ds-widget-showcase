import type { StoryGuideEntry } from "@workspace/storybook";

export const STORY_GUIDE: readonly StoryGuideEntry[] = [
    {
        name: "ResizableWidgetFrame",
        description: "Metadata defaults with pixel sizing, drag resize, and frame chrome controls.",
    },
    {
        name: "WindowFrame",
        description: "Host-owned dialog window chrome with move, maximize, and close controls.",
    },
    {
        name: "CompactFrame, Collapsed, Manageable, MobileViewport",
        description: "Control wrapping, collapsed workspace frame, manage actions, and mobile portrait layout.",
    },
    {
        name: "LoadingWorkspace, LoadingWindow, LoadingPreview",
        description: "Frame loading state across workspace, window, and preview variants.",
    },
    {
        name: "LoadingContent",
        description: "The sender has no content loading stage; a pending interop stub renders the form.",
    },
    {
        name: "MockData",
        description: "Fixture draft text is composed and sent with Actions spies for interop and host notify.",
    },
    {
        name: "ErrorWorkspace, ErrorWindow",
        description: "Frame error state with a Retry spy in workspace and window variants.",
    },
    {
        name: "ContentError",
        description: "The sender has no content error path; a pending interop stub renders the form.",
    },
];
