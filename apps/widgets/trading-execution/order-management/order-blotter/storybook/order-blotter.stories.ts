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
import { OrderBlotter } from "../src/app/order-blotter";
import ORDER_BLOTTER_WIDGET_METADATA from "../src/app/constants/order-blotter.metadata";
import {
    ORDER_BLOTTER_STORY_PRESETS,
    createOrderBlotterStoryArgs,
    orderBlotterHostAction,
} from "./order-blotter.mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Trading Execution/Order Management/Order Blotter",
    component: OrderBlotter,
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
                component: ORDER_BLOTTER_WIDGET_METADATA.description,
            },
        },
    },
    args: createOrderBlotterStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: OrderBlotter,
            host: createWidgetStoryHostInputs(
                ORDER_BLOTTER_WIDGET_METADATA,
                args,
                { onAction: orderBlotterHostAction },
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
    args: createOrderBlotterStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createOrderBlotterStoryArgs(ORDER_BLOTTER_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createOrderBlotterStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createOrderBlotterStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createOrderBlotterStoryArgs(ORDER_BLOTTER_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
