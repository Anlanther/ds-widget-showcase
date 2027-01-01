import {
    applicationConfig,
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
import { CoreGrid } from "../src/app/core-grid";
import CORE_GRID_WIDGET_METADATA from "../src/app/constants/core-grid.metadata";
import { CORE_GRID_STORY_DOCS } from "./docs";
import {
    CORE_GRID_FAILING_CONTENT_PROVIDERS,
    CORE_GRID_FAILING_SAVE_PROVIDERS,
    CORE_GRID_FIXTURE_PROVIDERS,
    CORE_GRID_PENDING_CONTENT_PROVIDERS,
    CORE_GRID_PENDING_SAVE_PROVIDERS,
    CORE_GRID_STORY_PRESETS,
    coreGridFrameRetryAction,
    coreGridHostAction,
    createCoreGridStoryArgs,
    playCoreGridBulkSave,
} from "./mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Core/Data Display/Core Grid",
    component: CoreGrid,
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
                component: CORE_GRID_STORY_DOCS,
            },
        },
    },
    args: createCoreGridStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: CoreGrid,
            host: createWidgetStoryHostInputs(CORE_GRID_WIDGET_METADATA, args, {
                onAction: coreGridHostAction,
            }),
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

export const ResizableWidgetFrame: Story = {};

export const WindowFrame: Story = {
    args: createCoreGridStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createCoreGridStoryArgs(CORE_GRID_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createCoreGridStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createCoreGridStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createCoreGridStoryArgs(CORE_GRID_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};

export const LoadingWorkspace: Story = {
    args: createCoreGridStoryArgs({ loading: true }),
};

export const LoadingWindow: Story = {
    args: createCoreGridStoryArgs({
        variant: "window",
        loading: true,
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const LoadingPreview: Story = {
    args: createCoreGridStoryArgs({ variant: "preview", loading: true }),
};

export const LoadingContent: Story = {
    args: createCoreGridStoryArgs(),
    decorators: [
        applicationConfig({
            providers: CORE_GRID_PENDING_CONTENT_PROVIDERS,
        }),
    ],
};

export const LoadingAction: Story = {
    args: createCoreGridStoryArgs(CORE_GRID_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: CORE_GRID_PENDING_SAVE_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playCoreGridBulkSave(canvasElement);
    },
};

export const MockData: Story = {
    args: createCoreGridStoryArgs(CORE_GRID_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: CORE_GRID_FIXTURE_PROVIDERS,
        }),
    ],
};

export const ErrorWorkspace: Story = {
    args: createCoreGridStoryArgs({
        error: "The orders service did not respond within the expected time.",
        showRetry: true,
        onRetry: coreGridFrameRetryAction,
    }),
};

export const ErrorWindow: Story = {
    args: createCoreGridStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
        error: "The orders service did not respond within the expected time.",
        showRetry: true,
        onRetry: coreGridFrameRetryAction,
    }),
};

export const ContentError: Story = {
    args: createCoreGridStoryArgs(),
    decorators: [
        applicationConfig({
            providers: CORE_GRID_FAILING_CONTENT_PROVIDERS,
        }),
    ],
};

export const ActionError: Story = {
    args: createCoreGridStoryArgs(CORE_GRID_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: CORE_GRID_FAILING_SAVE_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playCoreGridBulkSave(canvasElement);
    },
};
