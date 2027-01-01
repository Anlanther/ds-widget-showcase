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
import { ConfigGrid } from "../src/app/config-grid";
import CONFIG_GRID_WIDGET_METADATA from "../src/app/constants/config-grid.metadata";
import { CONFIG_GRID_STORY_DOCS } from "./docs";
import {
    CONFIG_GRID_FAILING_CONTENT_PROVIDERS,
    CONFIG_GRID_FIXTURE_PROVIDERS,
    CONFIG_GRID_PENDING_CONTENT_PROVIDERS,
    CONFIG_GRID_STORY_PRESETS,
    configGridHostAction,
    createConfigGridStoryArgs,
} from "./mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Core/Data Display/Config Grid",
    component: ConfigGrid,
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
                component: CONFIG_GRID_STORY_DOCS,
            },
        },
    },
    args: createConfigGridStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: ConfigGrid,
            host: createWidgetStoryHostInputs(
                CONFIG_GRID_WIDGET_METADATA,
                args,
                { onAction: configGridHostAction },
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
    args: createConfigGridStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createConfigGridStoryArgs(CONFIG_GRID_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createConfigGridStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createConfigGridStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createConfigGridStoryArgs(CONFIG_GRID_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};

export const LoadingWorkspace: Story = {
    args: createConfigGridStoryArgs({ loading: true }),
};

export const LoadingWindow: Story = {
    args: createConfigGridStoryArgs({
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
    args: createConfigGridStoryArgs({ variant: "preview", loading: true }),
};

export const LoadingContent: Story = {
    args: createConfigGridStoryArgs(CONFIG_GRID_STORY_PRESETS.desktop),
    decorators: [
        applicationConfig({
            providers: CONFIG_GRID_PENDING_CONTENT_PROVIDERS,
        }),
    ],
};

export const MockData: Story = {
    args: createConfigGridStoryArgs(CONFIG_GRID_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: CONFIG_GRID_FIXTURE_PROVIDERS,
        }),
    ],
};

export const ErrorWorkspace: Story = {
    args: createConfigGridStoryArgs({
        error: "The grid config service did not respond within the expected time.",
        showRetry: true,
    }),
};

export const ErrorWindow: Story = {
    args: createConfigGridStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
        error: "The grid config service did not respond within the expected time.",
        showRetry: true,
    }),
};

export const ContentError: Story = {
    args: createConfigGridStoryArgs(CONFIG_GRID_STORY_PRESETS.desktop),
    decorators: [
        applicationConfig({
            providers: CONFIG_GRID_FAILING_CONTENT_PROVIDERS,
        }),
    ],
};
