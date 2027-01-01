import type { StoryGuideEntry } from "./types";

export const STORY_GUIDE: readonly StoryGuideEntry[] = [
    {
        name: "ResizableWidgetFrame",
        description: "Metadata defaults with pixel sizing, drag resize, and frame chrome controls.",
    },
    {
        name: "WindowFrame, DialogContext",
        description: "Dialog window chrome and seeded order context that scopes chart data.",
    },
    {
        name: "CompactFrame, Collapsed, Manageable, MobileViewport",
        description: "Compact layout, collapsed workspace frame, manage actions, and mobile portrait layout.",
    },
    {
        name: "LoadingWorkspace, LoadingWindow, LoadingPreview",
        description: "Frame loading state across workspace, window, and preview variants.",
    },
    {
        name: "LoadingContent",
        description: "Deferred orders and quotes services keep the chart loading overlay visible.",
    },
    {
        name: "MockData",
        description: "Fixture orders and quotes render all chart modes with Actions spies.",
    },
    {
        name: "ErrorWorkspace, ErrorWindow",
        description: "Frame error state with a Retry spy in workspace and window variants.",
    },
    {
        name: "ContentError",
        description: "Failing orders service shows the chart error banner with Retry wired to reload the resource.",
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
