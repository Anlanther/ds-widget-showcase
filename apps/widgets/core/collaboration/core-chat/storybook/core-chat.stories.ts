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
import { CoreChat } from "../src/app/core-chat";
import CORE_CHAT_WIDGET_METADATA from "../src/app/constants/core-chat.metadata";
import {
    CORE_CHAT_STORY_PRESETS,
    coreChatHostAction,
    createCoreChatStoryArgs,
} from "./core-chat.mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Core/Collaboration/Core Chat",
    component: CoreChat,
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
                component: CORE_CHAT_WIDGET_METADATA.description,
            },
        },
    },
    args: createCoreChatStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: CoreChat,
            host: createWidgetStoryHostInputs(CORE_CHAT_WIDGET_METADATA, args, {
                onAction: coreChatHostAction,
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
    args: createCoreChatStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createCoreChatStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createCoreChatStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
