export const REQUIRED_DESIGN_SYSTEM_STORY_HEADINGS = [
    "### When to use",
    "### When not to use",
    "### How to use",
    "### Related",
];

export const REQUIRED_WIDGET_STORY_NAMES = [
    "ResizableWidgetFrame",
    "WindowFrame",
    "LoadingWorkspace",
    "LoadingWindow",
    "LoadingPreview",
    "LoadingContent",
    "MockData",
    "ErrorWorkspace",
    "ErrorWindow",
    "ContentError",
];

export const REQUIRED_WIDGET_DOC_HEADINGS = [
    "## Features",
    "## Design system components",
    "## Custom components",
];

export function missingHeadings(text, requiredHeadings) {
    const lines = new Set(
        text.split("\n").map((line) => line.trim()),
    );
    return requiredHeadings.filter((heading) => !lines.has(heading));
}

export function missingDesignSystemStoryHeadings(description) {
    return missingHeadings(
        description,
        REQUIRED_DESIGN_SYSTEM_STORY_HEADINGS,
    );
}

export function missingWidgetStoryExports(exportedNames) {
    return REQUIRED_WIDGET_STORY_NAMES.filter(
        (name) => !exportedNames.has(name),
    );
}

export function missingWidgetDocHeadings(source) {
    return missingHeadings(source, REQUIRED_WIDGET_DOC_HEADINGS);
}
