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

export const WIDGET_KIT_STORY_TITLE_PREFIX = "Widget Kit/";

export const REQUIRED_WIDGET_DOC_HEADINGS = [
    "## Features",
    "## Design system components",
    "## Custom components",
];

export const SHOWCASE_REQUIRED_STORY_EXPORTS = ["Default", "MobileViewport"];

export const SHOWCASE_DIALOG_REQUIRED_STORY_EXPORTS = ["Closed", "Open"];

export const SHOWCASE_STORY_TITLE_PREFIX = "Showcase/";

export function missingHeadings(text, requiredHeadings) {
    const lines = new Set(text.split("\n").map((line) => line.trim()));
    return requiredHeadings.filter((heading) => !lines.has(heading));
}

export function missingDesignSystemStoryHeadings(description) {
    return missingHeadings(description, REQUIRED_DESIGN_SYSTEM_STORY_HEADINGS);
}

export const missingComponentStoryHeadings = missingDesignSystemStoryHeadings;

export function missingWidgetKitStoryComponents(source, components) {
    return components.filter(
        (name) => !new RegExp(`\\b${name}\\b`).test(source),
    );
}

export function isValidWidgetKitStoryTitle(title) {
    return title.startsWith(WIDGET_KIT_STORY_TITLE_PREFIX);
}

export function missingWidgetStoryExports(exportedNames) {
    return REQUIRED_WIDGET_STORY_NAMES.filter(
        (name) => !exportedNames.has(name),
    );
}

export function missingShowcaseStoryExports(exportedNames, isDialog) {
    const required = isDialog
        ? [
              ...SHOWCASE_REQUIRED_STORY_EXPORTS,
              ...SHOWCASE_DIALOG_REQUIRED_STORY_EXPORTS,
          ]
        : SHOWCASE_REQUIRED_STORY_EXPORTS;
    return required.filter((name) => !exportedNames.has(name));
}

export function missingWidgetDocHeadings(source) {
    return missingHeadings(source, REQUIRED_WIDGET_DOC_HEADINGS);
}
