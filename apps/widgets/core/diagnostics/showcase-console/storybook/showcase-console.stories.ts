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
import { ShowcaseConsole } from "../src/app/showcase-console";
import SHOWCASE_CONSOLE_WIDGET_METADATA from "../src/app/constants/showcase-console.metadata";
import { SHOWCASE_CONSOLE_STORY_DOCS } from "./docs";
import {
    SHOWCASE_CONSOLE_FAILING_ACTION_PROVIDERS,
    SHOWCASE_CONSOLE_FAILING_CONTENT_PROVIDERS,
    SHOWCASE_CONSOLE_FIXTURE_PROVIDERS,
    SHOWCASE_CONSOLE_PENDING_CONTENT_PROVIDERS,
    SHOWCASE_CONSOLE_STORY_PRESETS,
    createShowcaseConsoleStoryArgs,
    playShowcaseConsoleOpenApp,
    showcaseConsoleFrameRetryAction,
    showcaseConsoleHostAction,
} from "./mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Core/Diagnostics/Showcase Console",
    component: ShowcaseConsole,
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
                component: SHOWCASE_CONSOLE_STORY_DOCS,
            },
        },
    },
    args: createShowcaseConsoleStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: ShowcaseConsole,
            host: createWidgetStoryHostInputs(
                SHOWCASE_CONSOLE_WIDGET_METADATA,
                args,
                { onAction: showcaseConsoleHostAction },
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
    args: createShowcaseConsoleStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createShowcaseConsoleStoryArgs(
        SHOWCASE_CONSOLE_STORY_PRESETS.compact,
    ),
};

export const Collapsed: Story = {
    args: createShowcaseConsoleStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createShowcaseConsoleStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createShowcaseConsoleStoryArgs(SHOWCASE_CONSOLE_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};

export const LoadingWorkspace: Story = {
    args: createShowcaseConsoleStoryArgs({ loading: true }),
};

export const LoadingWindow: Story = {
    args: createShowcaseConsoleStoryArgs({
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
    args: createShowcaseConsoleStoryArgs({ variant: "preview", loading: true }),
};

export const LoadingContent: Story = {
    args: createShowcaseConsoleStoryArgs(
        SHOWCASE_CONSOLE_STORY_PRESETS.desktop,
    ),
    decorators: [
        applicationConfig({
            providers: SHOWCASE_CONSOLE_PENDING_CONTENT_PROVIDERS,
        }),
    ],
};

export const MockData: Story = {
    args: createShowcaseConsoleStoryArgs(
        SHOWCASE_CONSOLE_STORY_PRESETS.mockData,
    ),
    decorators: [
        applicationConfig({
            providers: SHOWCASE_CONSOLE_FIXTURE_PROVIDERS,
        }),
    ],
};

export const ErrorWorkspace: Story = {
    args: createShowcaseConsoleStoryArgs({
        error: "The showcase host did not respond within the expected time.",
        showRetry: true,
        onRetry: showcaseConsoleFrameRetryAction,
    }),
};

export const ErrorWindow: Story = {
    args: createShowcaseConsoleStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
        error: "The showcase host did not respond within the expected time.",
        showRetry: true,
        onRetry: showcaseConsoleFrameRetryAction,
    }),
};

export const ContentError: Story = {
    args: createShowcaseConsoleStoryArgs(
        SHOWCASE_CONSOLE_STORY_PRESETS.desktop,
    ),
    decorators: [
        applicationConfig({
            providers: SHOWCASE_CONSOLE_FAILING_CONTENT_PROVIDERS,
        }),
    ],
};

export const ActionError: Story = {
    args: createShowcaseConsoleStoryArgs(
        SHOWCASE_CONSOLE_STORY_PRESETS.desktop,
    ),
    decorators: [
        applicationConfig({
            providers: SHOWCASE_CONSOLE_FAILING_ACTION_PROVIDERS,
        }),
    ],
    play: async ({ canvasElement }) => {
        await playShowcaseConsoleOpenApp(canvasElement);
    },
};
