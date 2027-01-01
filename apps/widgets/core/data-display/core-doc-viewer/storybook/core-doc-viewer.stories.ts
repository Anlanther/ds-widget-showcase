import {
    moduleMetadata,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import {
    WidgetStoryHost,
    createWidgetStoryHostInputs,
    widgetStoryArgTypes,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import { CoreDocViewer } from "../src/app/core-doc-viewer";
import CORE_DOC_VIEWER_WIDGET_METADATA from "../src/app/constants/core-doc-viewer.metadata";
import { CORE_DOC_VIEWER_STORY_DOCS } from "./docs";
import {
    CORE_DOC_VIEWER_INVALID_CONTEXT,
    CORE_DOC_VIEWER_PDF_CONTEXT,
    CORE_DOC_VIEWER_STORY_PRESETS,
    CORE_DOC_VIEWER_WEB_CONTEXT,
    coreDocViewerFrameRetryAction,
    coreDocViewerHostAction,
    createCoreDocViewerStoryArgs,
} from "./mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Core/Data Display/Core Doc Viewer",
    component: CoreDocViewer,
    tags: ["autodocs"],
    decorators: [
        moduleMetadata({
            imports: [WidgetStoryHost],
        }),
    ],
    parameters: {
        layout: "centered",
        docs: {
            description: {
                component: CORE_DOC_VIEWER_STORY_DOCS,
            },
        },
    },
    args: createCoreDocViewerStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: CoreDocViewer,
            host: createWidgetStoryHostInputs(
                CORE_DOC_VIEWER_WIDGET_METADATA,
                args,
                { onAction: coreDocViewerHostAction },
            ),
            frame: args,
            frameWidth: args.frameWidth,
            frameHeight: args.frameHeight,
        },
        template: `
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<WidgetStoryHostArgs>;

const WINDOW_OVERRIDES: Partial<WidgetStoryHostArgs> = {
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false,
};

export const ResizableWidgetFrame: Story = {};

export const WindowFrame: Story = {
    args: createCoreDocViewerStoryArgs(WINDOW_OVERRIDES),
};

export const DialogContextPdf: Story = {
    args: createCoreDocViewerStoryArgs({
        ...CORE_DOC_VIEWER_STORY_PRESETS.desktop,
        ...WINDOW_OVERRIDES,
        dialogContext: CORE_DOC_VIEWER_PDF_CONTEXT,
    }),
};

export const DialogContextWeb: Story = {
    args: createCoreDocViewerStoryArgs({
        ...CORE_DOC_VIEWER_STORY_PRESETS.desktop,
        ...WINDOW_OVERRIDES,
        dialogContext: CORE_DOC_VIEWER_WEB_CONTEXT,
    }),
};

export const InvalidContext: Story = {
    args: createCoreDocViewerStoryArgs({
        ...WINDOW_OVERRIDES,
        dialogContext: CORE_DOC_VIEWER_INVALID_CONTEXT,
    }),
};

export const CompactFrame: Story = {
    args: createCoreDocViewerStoryArgs(CORE_DOC_VIEWER_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createCoreDocViewerStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createCoreDocViewerStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createCoreDocViewerStoryArgs(CORE_DOC_VIEWER_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};

export const LoadingWorkspace: Story = {
    args: createCoreDocViewerStoryArgs({ loading: true }),
};

export const LoadingWindow: Story = {
    args: createCoreDocViewerStoryArgs({
        ...WINDOW_OVERRIDES,
        loading: true,
    }),
};

export const LoadingPreview: Story = {
    args: createCoreDocViewerStoryArgs({ variant: "preview", loading: true }),
};

export const LoadingContent: Story = {
    args: createCoreDocViewerStoryArgs(),
};

export const MockData: Story = {
    args: createCoreDocViewerStoryArgs({
        ...CORE_DOC_VIEWER_STORY_PRESETS.desktop,
        dialogContext: CORE_DOC_VIEWER_PDF_CONTEXT,
    }),
};

export const ErrorWorkspace: Story = {
    args: createCoreDocViewerStoryArgs({
        error: "The document frame could not be prepared.",
        showRetry: true,
        onRetry: coreDocViewerFrameRetryAction,
    }),
};

export const ErrorWindow: Story = {
    args: createCoreDocViewerStoryArgs({
        ...WINDOW_OVERRIDES,
        error: "The document frame could not be prepared.",
        showRetry: true,
        onRetry: coreDocViewerFrameRetryAction,
    }),
};

export const ContentError: Story = {
    args: createCoreDocViewerStoryArgs({
        ...WINDOW_OVERRIDES,
        dialogContext: CORE_DOC_VIEWER_INVALID_CONTEXT,
    }),
};
