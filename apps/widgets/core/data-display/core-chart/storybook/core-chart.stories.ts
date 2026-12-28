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
import { CoreChart } from "../src/app/core-chart";
import CORE_CHART_WIDGET_METADATA from "../src/app/constants/core-chart.metadata";
import {
    CORE_CHART_DIALOG_CONTEXT,
    CORE_CHART_STORY_PRESETS,
    coreChartHostAction,
    createCoreChartStoryArgs,
} from "./core-chart.mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Core/Data Display/Core Chart",
    component: CoreChart,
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
                component: CORE_CHART_WIDGET_METADATA.description,
            },
        },
    },
    args: createCoreChartStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: CoreChart,
            host: createWidgetStoryHostInputs(
                CORE_CHART_WIDGET_METADATA,
                args,
                { onAction: coreChartHostAction },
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
    args: createCoreChartStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const DialogContext: Story = {
    args: createCoreChartStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
        dialogContext: CORE_CHART_DIALOG_CONTEXT,
    }),
};

export const CompactFrame: Story = {
    args: createCoreChartStoryArgs(CORE_CHART_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createCoreChartStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createCoreChartStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createCoreChartStoryArgs(CORE_CHART_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
