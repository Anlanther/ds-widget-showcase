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
        name: "DialogContextPdf, DialogContextWeb, InvalidContext",
        description: "Seeded PDF and website sources plus the invalid source error state.",
    },
    {
        name: "CompactFrame, Collapsed, Manageable, MobileViewport",
        description: "Compact toolbar wrapping, collapsed workspace frame, manage actions, and mobile portrait layout.",
    },
    {
        name: "LoadingWorkspace, LoadingWindow, LoadingPreview",
        description: "Frame loading state across workspace, window, and preview variants.",
    },
    {
        name: "LoadingContent",
        description: "Widget content without a selected source renders its empty state while no source loads.",
    },
    {
        name: "MockData",
        description: "Seeded PDF dialog context renders a realistic document toolbar and frame with Actions spies.",
    },
    {
        name: "ErrorWorkspace, ErrorWindow",
        description: "Frame error state with a Retry spy in workspace and window variants.",
    },
    {
        name: "ContentError",
        description: "Invalid source context renders the danger source unavailable state.",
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
