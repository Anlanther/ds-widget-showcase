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
import { MessageLogger } from "../src/app/message-logger";
import MESSAGE_LOGGER_WIDGET_METADATA from "../src/app/constants/message-logger.metadata";
import {
    MESSAGE_LOGGER_STORY_PRESETS,
    createMessageLoggerStoryArgs,
    messageLoggerHostAction,
} from "./message-logger.mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Core/Messaging/Message Logger",
    component: MessageLogger,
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
                component: MESSAGE_LOGGER_WIDGET_METADATA.description,
            },
        },
    },
    args: createMessageLoggerStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: MessageLogger,
            host: createWidgetStoryHostInputs(
                MESSAGE_LOGGER_WIDGET_METADATA,
                args,
                { onAction: messageLoggerHostAction },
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
    args: createMessageLoggerStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createMessageLoggerStoryArgs(MESSAGE_LOGGER_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createMessageLoggerStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createMessageLoggerStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createMessageLoggerStoryArgs(MESSAGE_LOGGER_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
