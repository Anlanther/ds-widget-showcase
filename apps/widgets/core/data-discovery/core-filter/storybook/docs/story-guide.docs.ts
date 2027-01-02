import type { StoryGuideEntry } from "@workspace/storybook";

export const STORY_GUIDE: readonly StoryGuideEntry[] = [
    {
        name: "ResizableWidgetFrame",
        description:
            "Metadata defaults with pixel sizing, drag resize, and frame chrome controls.",
    },
    {
        name: "WindowFrame",
        description:
            "Host-owned dialog window chrome with move, maximize, and close controls.",
    },
    {
        name: "CompactFrame, Collapsed, Manageable, MobileViewport",
        description:
            "Toolbar wrapping, collapsed workspace frame, manage actions, and mobile portrait layout.",
    },
    {
        name: "LoadingWorkspace, LoadingWindow, LoadingPreview",
        description:
            "Frame loading state across workspace, window, and preview variants.",
    },
    {
        name: "LoadingContent",
        description:
            "Pending seed state stub keeps the filter form in its empty content state.",
    },
    {
        name: "MockData",
        description:
            "Seeded filter state renders all five filter panels with Actions spies for broadcast and interop.",
    },
    {
        name: "HorizontalLayout, HorizontalLayoutWide, HorizontalLayoutCompact, HorizontalLayoutMobile",
        description:
            "Seeded horizontal layout tiles across wide, compact, and mobile frame widths with header controls.",
    },
    {
        name: "HorizontalLayoutEmpty",
        description:
            "Horizontal layout with no active filters shows the shared empty state.",
    },
    {
        name: "SavedSnapshots, DirtySavedSnapshot",
        description:
            "Seeded snapshots show an active saved snapshot and an unsaved-changes state with Update enabled.",
    },
    {
        name: "SnapshotsDisabled, SnapshotsReadOnly, ReadOnlyWidget",
        description:
            "Feature permissions hide the snapshot row, disable write actions, or disable actions through host readOnly.",
    },
    {
        name: "ErrorWorkspace, ErrorWindow",
        description:
            "Frame error state with a Retry spy in workspace and window variants.",
    },
    {
        name: "ContentError",
        description:
            "Failing seed-state stub shows the widget fallback content without breaking the frame.",
    },
];
