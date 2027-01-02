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
import { AiChatDemo } from "../src/app/ai-chat-demo";
import AI_CHAT_DEMO_WIDGET_METADATA from "../src/app/constants/ai-chat-demo.metadata";
import { AI_CHAT_DEMO_STORY_DOCS } from "./docs";
import {
    AI_CHAT_DEMO_FAILING_ACTION_PROVIDERS,
    AI_CHAT_DEMO_FAILING_CONTENT_PROVIDERS,
    AI_CHAT_DEMO_FIXTURE_PROVIDERS,
    AI_CHAT_DEMO_PENDING_ACTION_PROVIDERS,
    AI_CHAT_DEMO_PENDING_CONTENT_PROVIDERS,
    AI_CHAT_DEMO_STORY_PRESETS,
    aiChatDemoFrameRetryAction,
    aiChatDemoHostAction,
    createAiChatDemoStoryArgs,
    playAiChatDemoSendStarter,
} from "./mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Core/Collaboration/AI Chat Demo",
    component: AiChatDemo,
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
                component: AI_CHAT_DEMO_STORY_DOCS,
            },
        },
    },
    args: createAiChatDemoStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: AiChatDemo,
            host: createWidgetStoryHostInputs(
                AI_CHAT_DEMO_WIDGET_METADATA,
                args,
                {
                    onAction: aiChatDemoHostAction,
                },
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
    args: createAiChatDemoStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createAiChatDemoStoryArgs(AI_CHAT_DEMO_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createAiChatDemoStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createAiChatDemoStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createAiChatDemoStoryArgs(AI_CHAT_DEMO_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};

export const LoadingWorkspace: Story = {
    args: createAiChatDemoStoryArgs({ loading: true }),
};

export const LoadingWindow: Story = {
    args: createAiChatDemoStoryArgs({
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
    args: createAiChatDemoStoryArgs({ variant: "preview", loading: true }),
};

export const LoadingContent: Story = {
    args: createAiChatDemoStoryArgs(AI_CHAT_DEMO_STORY_PRESETS.desktop),
    decorators: [
        applicationConfig({
            providers: AI_CHAT_DEMO_PENDING_CONTENT_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playAiChatDemoSendStarter(canvasElement);
    },
};

export const LoadingAction: Story = {
    args: createAiChatDemoStoryArgs(AI_CHAT_DEMO_STORY_PRESETS.desktop),
    decorators: [
        applicationConfig({
            providers: AI_CHAT_DEMO_PENDING_ACTION_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playAiChatDemoSendStarter(canvasElement);
    },
};

export const MockData: Story = {
    args: createAiChatDemoStoryArgs(AI_CHAT_DEMO_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: AI_CHAT_DEMO_FIXTURE_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playAiChatDemoSendStarter(canvasElement);
    },
};

export const ErrorWorkspace: Story = {
    args: createAiChatDemoStoryArgs({
        error: "The assistant service did not respond within the expected time.",
        showRetry: true,
        onRetry: aiChatDemoFrameRetryAction,
    }),
};

export const ErrorWindow: Story = {
    args: createAiChatDemoStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
        error: "The assistant service did not respond within the expected time.",
        showRetry: true,
        onRetry: aiChatDemoFrameRetryAction,
    }),
};

export const ContentError: Story = {
    args: createAiChatDemoStoryArgs(AI_CHAT_DEMO_STORY_PRESETS.desktop),
    decorators: [
        applicationConfig({
            providers: AI_CHAT_DEMO_FAILING_CONTENT_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playAiChatDemoSendStarter(canvasElement);
    },
};

export const ActionError: Story = {
    args: createAiChatDemoStoryArgs(AI_CHAT_DEMO_STORY_PRESETS.desktop),
    decorators: [
        applicationConfig({
            providers: AI_CHAT_DEMO_FAILING_ACTION_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playAiChatDemoSendStarter(canvasElement);
    },
};
