import {
    createWidgetStoryHostArgs,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import { fn } from "storybook/test";
import CORE_DOC_VIEWER_WIDGET_METADATA from "../src/app/constants/core-doc-viewer.metadata";

export const CORE_DOC_VIEWER_STORY_PRESETS = {
    desktop: { frameWidth: 960, frameHeight: 720 },
    compact: { frameWidth: 360, frameHeight: 460 },
    mobile: { frameWidth: 358, frameHeight: 520 },
} as const;

function storybookDocumentUrl(name: string): string {
    if (typeof document !== "undefined") {
        return new URL(name, document.baseURI).toString();
    }
    return `http://localhost:4500/${name}`;
}

export const CORE_DOC_VIEWER_PDF_CONTEXT: Readonly<Record<string, string>> = {
    url: storybookDocumentUrl("index.json?view=pdf"),
    title: "Mock source document",
    kind: "pdf",
};

export const CORE_DOC_VIEWER_WEB_CONTEXT: Readonly<Record<string, string>> = {
    url: storybookDocumentUrl("index.json?view=web"),
    title: "Workspace reference page",
    kind: "web",
};

export const CORE_DOC_VIEWER_INVALID_CONTEXT: Readonly<Record<string, string>> =
    {
        url: "javascript:alert('invalid')",
        title: "Invalid source",
    };

export const coreDocViewerHostAction = fn().mockName(
    "core-doc-viewer.host.onAction",
);

export function createCoreDocViewerStoryArgs(
    overrides: Partial<WidgetStoryHostArgs> = {},
): WidgetStoryHostArgs {
    return createWidgetStoryHostArgs(
        CORE_DOC_VIEWER_WIDGET_METADATA,
        overrides,
    );
}
