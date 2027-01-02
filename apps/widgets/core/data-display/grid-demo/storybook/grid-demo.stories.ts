import {
    applicationConfig,
    moduleMetadata,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import {
    clickTestId,
    WidgetStoryHost,
    createWidgetStoryHostInputs,
    widgetStoryArgTypes,
    type WidgetStoryHostArgs,
} from "@workspace/storybook";
import { GridDemo } from "../src/app/grid-demo";
import GRID_DEMO_WIDGET_METADATA from "../src/app/constants/grid-demo.metadata";
import { GRID_DEMO_STORY_DOCS } from "./docs";
import {
    GRID_DEMO_FAILING_CONTENT_PROVIDERS,
    GRID_DEMO_FAILING_SAVE_PROVIDERS,
    GRID_DEMO_FIXTURE_PROVIDERS,
    GRID_DEMO_PENDING_CONTENT_PROVIDERS,
    GRID_DEMO_PENDING_SAVE_PROVIDERS,
    GRID_DEMO_STORY_PRESETS,
    gridDemoFrameRetryAction,
    gridDemoHostAction,
    createGridDemoStoryArgs,
    playGridDemoBulkSave,
} from "./mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Core/Data Display/Grid Demo",
    component: GridDemo,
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
                component: GRID_DEMO_STORY_DOCS,
            },
        },
    },
    args: createGridDemoStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: GridDemo,
            host: createWidgetStoryHostInputs(GRID_DEMO_WIDGET_METADATA, args, {
                onAction: gridDemoHostAction,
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
    args: createGridDemoStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createGridDemoStoryArgs(GRID_DEMO_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createGridDemoStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createGridDemoStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createGridDemoStoryArgs(GRID_DEMO_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};

export const LoadingWorkspace: Story = {
    args: createGridDemoStoryArgs({ loading: true }),
};

export const LoadingWindow: Story = {
    args: createGridDemoStoryArgs({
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
    args: createGridDemoStoryArgs({ variant: "preview", loading: true }),
};

export const LoadingContent: Story = {
    args: createGridDemoStoryArgs(),
    decorators: [
        applicationConfig({
            providers: GRID_DEMO_PENDING_CONTENT_PROVIDERS,
        }),
    ],
};

export const LoadingAction: Story = {
    args: createGridDemoStoryArgs(GRID_DEMO_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: GRID_DEMO_PENDING_SAVE_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playGridDemoBulkSave(canvasElement);
    },
};

export const MockData: Story = {
    args: createGridDemoStoryArgs(GRID_DEMO_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: GRID_DEMO_FIXTURE_PROVIDERS,
        }),
    ],
};

export const FinanceExample: Story = {
    args: createGridDemoStoryArgs(GRID_DEMO_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: GRID_DEMO_FIXTURE_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await clickTestId(canvasElement, "grid-demo-mode-finance");
    },
};

export const HrExample: Story = {
    args: createGridDemoStoryArgs(GRID_DEMO_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: GRID_DEMO_FIXTURE_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await clickTestId(canvasElement, "grid-demo-mode-hr");
    },
};

export const InventoryExample: Story = {
    args: createGridDemoStoryArgs(GRID_DEMO_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: GRID_DEMO_FIXTURE_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await clickTestId(canvasElement, "grid-demo-mode-inventory");
    },
};

export const PerformanceExample: Story = {
    args: createGridDemoStoryArgs(GRID_DEMO_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: GRID_DEMO_FIXTURE_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await clickTestId(canvasElement, "grid-demo-mode-performance");
    },
};

export const ErrorWorkspace: Story = {
    args: createGridDemoStoryArgs({
        error: "The orders service did not respond within the expected time.",
        showRetry: true,
        onRetry: gridDemoFrameRetryAction,
    }),
};

export const ErrorWindow: Story = {
    args: createGridDemoStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
        error: "The orders service did not respond within the expected time.",
        showRetry: true,
        onRetry: gridDemoFrameRetryAction,
    }),
};

export const ContentError: Story = {
    args: createGridDemoStoryArgs(),
    decorators: [
        applicationConfig({
            providers: GRID_DEMO_FAILING_CONTENT_PROVIDERS,
        }),
    ],
};

export const ActionError: Story = {
    args: createGridDemoStoryArgs(GRID_DEMO_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: GRID_DEMO_FAILING_SAVE_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playGridDemoBulkSave(canvasElement);
    },
};
