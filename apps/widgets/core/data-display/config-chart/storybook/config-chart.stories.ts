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
import { ConfigChart } from "../src/app/config-chart";
import CONFIG_CHART_WIDGET_METADATA from "../src/app/constants/config-chart.metadata";
import { CONFIG_CHART_STORY_DOCS } from "./docs";
import {
    CONFIG_CHART_FAILING_CONTENT_PROVIDERS,
    CONFIG_CHART_FIXTURE_PROVIDERS,
    CONFIG_CHART_PENDING_CONTENT_PROVIDERS,
    CONFIG_CHART_STORY_PRESETS,
    configChartHostAction,
    createConfigChartStoryArgs,
} from "./mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Core/Data Display/Config Chart",
    component: ConfigChart,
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
                component: CONFIG_CHART_STORY_DOCS,
            },
        },
    },
    args: createConfigChartStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: ConfigChart,
            host: createWidgetStoryHostInputs(
                CONFIG_CHART_WIDGET_METADATA,
                args,
                { onAction: configChartHostAction },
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
    args: createConfigChartStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createConfigChartStoryArgs(CONFIG_CHART_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createConfigChartStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createConfigChartStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createConfigChartStoryArgs(CONFIG_CHART_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};

export const LoadingWorkspace: Story = {
    args: createConfigChartStoryArgs({ loading: true }),
};

export const LoadingWindow: Story = {
    args: createConfigChartStoryArgs({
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
    args: createConfigChartStoryArgs({ variant: "preview", loading: true }),
};

export const LoadingContent: Story = {
    args: createConfigChartStoryArgs(CONFIG_CHART_STORY_PRESETS.desktop),
    decorators: [
        applicationConfig({
            providers: CONFIG_CHART_PENDING_CONTENT_PROVIDERS,
        }),
    ],
};

export const MockData: Story = {
    args: createConfigChartStoryArgs(CONFIG_CHART_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: CONFIG_CHART_FIXTURE_PROVIDERS,
        }),
    ],
};

export const ErrorWorkspace: Story = {
    args: createConfigChartStoryArgs({
        error: "The chart config service did not respond within the expected time.",
        showRetry: true,
    }),
};

export const ErrorWindow: Story = {
    args: createConfigChartStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
        error: "The chart config service did not respond within the expected time.",
        showRetry: true,
    }),
};

export const ContentError: Story = {
    args: createConfigChartStoryArgs(CONFIG_CHART_STORY_PRESETS.desktop),
    decorators: [
        applicationConfig({
            providers: CONFIG_CHART_FAILING_CONTENT_PROVIDERS,
        }),
    ],
};
