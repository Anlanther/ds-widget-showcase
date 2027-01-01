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
import { SendMessage } from "../src/app/send-message";
import SEND_MESSAGE_WIDGET_METADATA from "../src/app/constants/send-message.metadata";
import { SEND_MESSAGE_STORY_DOCS } from "./docs";
import {
    SEND_MESSAGE_FAILING_CONTENT_PROVIDERS,
    SEND_MESSAGE_FIXTURE_PROVIDERS,
    SEND_MESSAGE_PENDING_CONTENT_PROVIDERS,
    SEND_MESSAGE_STORY_PRESETS,
    createSendMessageStoryArgs,
    playSendMessageCompose,
    sendMessageFrameRetryAction,
    sendMessageHostAction,
} from "./mocks";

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
                component: SEND_MESSAGE_STORY_DOCS,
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

export const LoadingWorkspace: Story = {
    args: createSendMessageStoryArgs({ loading: true }),
};

export const LoadingWindow: Story = {
    args: createSendMessageStoryArgs({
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
    args: createSendMessageStoryArgs({ variant: "preview", loading: true }),
};

export const LoadingContent: Story = {
    args: createSendMessageStoryArgs(),
    decorators: [
        applicationConfig({
            providers: SEND_MESSAGE_PENDING_CONTENT_PROVIDERS,
        }),
    ],
};

export const MockData: Story = {
    args: createSendMessageStoryArgs(SEND_MESSAGE_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: SEND_MESSAGE_FIXTURE_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playSendMessageCompose(canvasElement);
    },
};

export const ErrorWorkspace: Story = {
    args: createSendMessageStoryArgs({
        error: "The message channel did not respond within the expected time.",
        showRetry: true,
        onRetry: sendMessageFrameRetryAction,
    }),
};

export const ErrorWindow: Story = {
    args: createSendMessageStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
        error: "The message channel did not respond within the expected time.",
        showRetry: true,
        onRetry: sendMessageFrameRetryAction,
    }),
};

export const ContentError: Story = {
    args: createSendMessageStoryArgs(),
    decorators: [
        applicationConfig({
            providers: SEND_MESSAGE_FAILING_CONTENT_PROVIDERS,
        }),
    ],
};
