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
import { MessageLogger } from "../src/app/message-logger";
import MESSAGE_LOGGER_WIDGET_METADATA from "../src/app/constants/message-logger.metadata";
import { MESSAGE_LOGGER_STORY_DOCS } from "./docs";
import {
    MESSAGE_LOGGER_FAILING_CONTENT_PROVIDERS,
    MESSAGE_LOGGER_FIXTURE_PROVIDERS,
    MESSAGE_LOGGER_PENDING_CONTENT_PROVIDERS,
    MESSAGE_LOGGER_STORY_PRESETS,
    createMessageLoggerStoryArgs,
    messageLoggerFrameRetryAction,
    messageLoggerHostAction,
} from "./mocks";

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
                component: MESSAGE_LOGGER_STORY_DOCS,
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

export const LoadingWorkspace: Story = {
    args: createMessageLoggerStoryArgs({ loading: true }),
};

export const LoadingWindow: Story = {
    args: createMessageLoggerStoryArgs({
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
    args: createMessageLoggerStoryArgs({ variant: "preview", loading: true }),
};

export const LoadingContent: Story = {
    args: createMessageLoggerStoryArgs(),
    decorators: [
        applicationConfig({
            providers: MESSAGE_LOGGER_PENDING_CONTENT_PROVIDERS,
        }),
    ],
};

export const MockData: Story = {
    args: createMessageLoggerStoryArgs(MESSAGE_LOGGER_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: MESSAGE_LOGGER_FIXTURE_PROVIDERS,
        }),
    ],
};

export const ErrorWorkspace: Story = {
    args: createMessageLoggerStoryArgs({
        error: "The message channel did not respond within the expected time.",
        showRetry: true,
        onRetry: messageLoggerFrameRetryAction,
    }),
};

export const ErrorWindow: Story = {
    args: createMessageLoggerStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
        error: "The message channel did not respond within the expected time.",
        showRetry: true,
        onRetry: messageLoggerFrameRetryAction,
    }),
};

export const ContentError: Story = {
    args: createMessageLoggerStoryArgs(),
    decorators: [
        applicationConfig({
            providers: MESSAGE_LOGGER_FAILING_CONTENT_PROVIDERS,
        }),
    ],
};
