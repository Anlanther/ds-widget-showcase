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
import { ReceiveMessage } from "../src/app/receive-message";
import RECEIVE_MESSAGE_WIDGET_METADATA from "../src/app/constants/receive-message.metadata";
import {
    RECEIVE_MESSAGE_STORY_PRESETS,
    createReceiveMessageStoryArgs,
    receiveMessageHostAction,
} from "./receive-message.mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Core/Messaging/Receive Message",
    component: ReceiveMessage,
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
                component: RECEIVE_MESSAGE_WIDGET_METADATA.description,
            },
        },
    },
    args: createReceiveMessageStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: ReceiveMessage,
            host: createWidgetStoryHostInputs(
                RECEIVE_MESSAGE_WIDGET_METADATA,
                args,
                { onAction: receiveMessageHostAction },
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
    args: createReceiveMessageStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createReceiveMessageStoryArgs(RECEIVE_MESSAGE_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createReceiveMessageStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createReceiveMessageStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createReceiveMessageStoryArgs(RECEIVE_MESSAGE_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
