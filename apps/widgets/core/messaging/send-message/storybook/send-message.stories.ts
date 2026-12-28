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
import { SendMessage } from "../src/app/send-message";
import SEND_MESSAGE_WIDGET_METADATA from "../src/app/constants/send-message.metadata";
import {
    SEND_MESSAGE_STORY_PRESETS,
    createSendMessageStoryArgs,
    sendMessageHostAction,
} from "./send-message.mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Core/Messaging/Send Message",
    component: SendMessage,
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
                component: SEND_MESSAGE_WIDGET_METADATA.description,
            },
        },
    },
    args: createSendMessageStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: SendMessage,
            host: createWidgetStoryHostInputs(
                SEND_MESSAGE_WIDGET_METADATA,
                args,
                { onAction: sendMessageHostAction },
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
    args: createSendMessageStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createSendMessageStoryArgs(SEND_MESSAGE_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createSendMessageStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createSendMessageStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createSendMessageStoryArgs(SEND_MESSAGE_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
