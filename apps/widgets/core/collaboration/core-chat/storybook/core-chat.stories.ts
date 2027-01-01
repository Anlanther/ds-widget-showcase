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
import { CoreChat } from "../src/app/core-chat";
import CORE_CHAT_WIDGET_METADATA from "../src/app/constants/core-chat.metadata";
import { CORE_CHAT_STORY_DOCS } from "./docs";
import {
    CORE_CHAT_FAILING_ACTION_PROVIDERS,
    CORE_CHAT_FAILING_CONTENT_PROVIDERS,
    CORE_CHAT_FIXTURE_PROVIDERS,
    CORE_CHAT_PENDING_ACTION_PROVIDERS,
    CORE_CHAT_PENDING_CONTENT_PROVIDERS,
    CORE_CHAT_STORY_PRESETS,
    coreChatFrameRetryAction,
    coreChatHostAction,
    createCoreChatStoryArgs,
    playCoreChatSendStarter,
} from "./mocks";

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
                component: CORE_CHAT_STORY_DOCS,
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

export const LoadingWorkspace: Story = {
    args: createCoreChatStoryArgs({ loading: true }),
};

export const LoadingWindow: Story = {
    args: createCoreChatStoryArgs({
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
    args: createCoreChatStoryArgs({ variant: "preview", loading: true }),
};

export const LoadingContent: Story = {
    args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.desktop),
    decorators: [
        applicationConfig({
            providers: CORE_CHAT_PENDING_CONTENT_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playCoreChatSendStarter(canvasElement);
    },
};

export const LoadingAction: Story = {
    args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.desktop),
    decorators: [
        applicationConfig({
            providers: CORE_CHAT_PENDING_ACTION_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playCoreChatSendStarter(canvasElement);
    },
};

export const MockData: Story = {
    args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: CORE_CHAT_FIXTURE_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playCoreChatSendStarter(canvasElement);
    },
};

export const ErrorWorkspace: Story = {
    args: createCoreChatStoryArgs({
        error: "The assistant service did not respond within the expected time.",
        showRetry: true,
        onRetry: coreChatFrameRetryAction,
    }),
};

export const ErrorWindow: Story = {
    args: createCoreChatStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
        error: "The assistant service did not respond within the expected time.",
        showRetry: true,
        onRetry: coreChatFrameRetryAction,
    }),
};

export const ContentError: Story = {
    args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.desktop),
    decorators: [
        applicationConfig({
            providers: CORE_CHAT_FAILING_CONTENT_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playCoreChatSendStarter(canvasElement);
    },
};

export const ActionError: Story = {
    args: createCoreChatStoryArgs(CORE_CHAT_STORY_PRESETS.desktop),
    decorators: [
        applicationConfig({
            providers: CORE_CHAT_FAILING_ACTION_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playCoreChatSendStarter(canvasElement);
    },
};
