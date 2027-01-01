import type { StoryGuideEntry } from "./types";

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
        description: "Toolbar wrapping, collapsed workspace frame, manage actions, and mobile portrait layout.",
    },
    {
        name: "LoadingWorkspace, LoadingWindow, LoadingPreview",
        description: "Frame loading state across workspace, window, and preview variants.",
    },
    {
        name: "LoadingContent",
        description: "Pending interop subscription keeps the empty state visible while no messages arrive.",
    },
    {
        name: "MockData",
        description: "Fixture interop messages populate the log with all four catalog types and Actions spies.",
    },
    {
        name: "ErrorWorkspace, ErrorWindow",
        description: "Frame error state with a Retry spy in workspace and window variants.",
    },
    {
        name: "ContentError",
        description: "The log has no failing subscription path; the story renders the empty state with a failing interop stub.",
    },
];

export const STORY_GUIDE_SECTION = [
    "## Story guide",
    "",
    "| Story | Purpose |",
    "| --- | --- |",
    ...STORY_GUIDE.map(
        (story) => `| \`${story.name}\` | ${story.description} |`,
    ),
].join("\n");
