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
            "Pending option service stub with seeded country and industry filters shows both filters in their option-loading state.",
    },
    {
        name: "LoadingPartialContent",
        description:
            "Country options resolve immediately while industry options stay pending, so one filter is loaded and editable beside another still loading.",
    },
    {
        name: "MockData",
        description:
            "Seeded filter state renders all five filter panels with fixture option service stubs and Actions spies for option requests, broadcast, and interop.",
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
            "Failing option service stub shows per-filter option errors with Retry without breaking the frame.",
    },
];
