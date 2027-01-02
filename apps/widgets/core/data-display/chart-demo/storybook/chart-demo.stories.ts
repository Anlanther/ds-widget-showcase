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
import { ChartDemo } from "../src/app/chart-demo";
import CHART_DEMO_WIDGET_METADATA from "../src/app/constants/chart-demo.metadata";
import { CHART_DEMO_STORY_DOCS } from "./docs";
import {
    CHART_DEMO_DIALOG_CONTEXT,
    CHART_DEMO_FAILING_CONTENT_PROVIDERS,
    CHART_DEMO_FIXTURE_PROVIDERS,
    CHART_DEMO_PENDING_CONTENT_PROVIDERS,
    CHART_DEMO_STORY_PRESETS,
    chartDemoFrameRetryAction,
    chartDemoHostAction,
    createChartDemoStoryArgs,
} from "./mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Core/Data Display/Chart Demo",
    component: ChartDemo,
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
                component: CHART_DEMO_STORY_DOCS,
            },
        },
    },
    args: createChartDemoStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: ChartDemo,
            host: createWidgetStoryHostInputs(
                CHART_DEMO_WIDGET_METADATA,
                args,
                { onAction: chartDemoHostAction },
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

export const ResizableWidgetFrame: Story = {};

export const WindowFrame: Story = {
    args: createChartDemoStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const DialogContext: Story = {
    args: createChartDemoStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
        dialogContext: CHART_DEMO_DIALOG_CONTEXT,
    }),
};

export const CompactFrame: Story = {
    args: createChartDemoStoryArgs(CHART_DEMO_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createChartDemoStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createChartDemoStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createChartDemoStoryArgs(CHART_DEMO_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};

export const LoadingWorkspace: Story = {
    args: createChartDemoStoryArgs({ loading: true }),
};

export const LoadingWindow: Story = {
    args: createChartDemoStoryArgs({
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
    args: createChartDemoStoryArgs({ variant: "preview", loading: true }),
};

export const LoadingContent: Story = {
    args: createChartDemoStoryArgs(CHART_DEMO_STORY_PRESETS.desktop),
    decorators: [
        applicationConfig({
            providers: CHART_DEMO_PENDING_CONTENT_PROVIDERS,
        }),
    ],
};

export const MockData: Story = {
    args: createChartDemoStoryArgs(CHART_DEMO_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: CHART_DEMO_FIXTURE_PROVIDERS,
        }),
    ],
};

export const ErrorWorkspace: Story = {
    args: createChartDemoStoryArgs({
        error: "The chart service did not respond within the expected time.",
        showRetry: true,
        onRetry: chartDemoFrameRetryAction,
    }),
};

export const ErrorWindow: Story = {
    args: createChartDemoStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
        error: "The chart service did not respond within the expected time.",
        showRetry: true,
        onRetry: chartDemoFrameRetryAction,
    }),
};

export const ContentError: Story = {
    args: createChartDemoStoryArgs(CHART_DEMO_STORY_PRESETS.desktop),
    decorators: [
        applicationConfig({
            providers: CHART_DEMO_FAILING_CONTENT_PROVIDERS,
        }),
    ],
};
