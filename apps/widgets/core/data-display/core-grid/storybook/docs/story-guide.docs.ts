import type { StoryGuideEntry } from "./types";

export const STORY_GUIDE: readonly StoryGuideEntry[] = [
    {
        name: "ResizableWidgetFrame",
        description: "Metadata defaults with pixel frame sizing, drag resize, and frame chrome controls.",
    },
    {
        name: "WindowFrame",
        description: "Host-owned dialog window chrome with move, maximize, and close controls.",
    },
    {
        name: "CompactFrame, Collapsed, Manageable, MobileViewport",
        description: "Compact toolbar wrapping, collapsed workspace frame, manage actions, and mobile portrait layout.",
    },
    {
        name: "LoadingWorkspace, LoadingWindow, LoadingPreview",
        description: "Frame loading state in the workspace, window, and preview variants.",
    },
    {
        name: "LoadingContent",
        description: "Deferred CoreDemoService keeps the widget orders resource pending so the ds-empty-state loading copy shows.",
    },
    {
        name: "LoadingAction",
        description: "Deferred saveOrders keeps the Send action in flight after a bulk edit.",
    },
    {
        name: "MockData",
        description: "Fixture orders and Actions spies for host intents and content interactions.",
    },
    {
        name: "ErrorWorkspace, ErrorWindow",
        description: "Frame error state with a Retry spy in workspace and window variants.",
    },
    {
        name: "ContentError",
        description: "Failing CoreDemoService shows the orders error ds-empty-state with a working Retry action.",
    },
    {
        name: "ActionError",
        description: "Failing saveOrders shows the save error banner and emits the failure notification.",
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
