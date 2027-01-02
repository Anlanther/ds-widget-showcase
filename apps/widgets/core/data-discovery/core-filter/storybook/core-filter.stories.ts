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
import { CoreFilter } from "../src/app/core-filter";
import CORE_FILTER_METADATA from "../src/app/constants/core-filter.metadata";
import { CORE_FILTER_STORY_DOCS } from "./docs";
import {
    CORE_FILTER_DIRTY_SNAPSHOT_PROVIDERS,
    CORE_FILTER_FAILING_CONTENT_PROVIDERS,
    CORE_FILTER_FIXTURE_PROVIDERS,
    CORE_FILTER_HORIZONTAL_EMPTY_PROVIDERS,
    CORE_FILTER_HORIZONTAL_PROVIDERS,
    CORE_FILTER_PARTIAL_CONTENT_PROVIDERS,
    CORE_FILTER_PENDING_CONTENT_PROVIDERS,
    CORE_FILTER_STORY_PRESETS,
    coreFilterFrameRetryAction,
    coreFilterHostAction,
    createCoreFilterStoryArgs,
} from "./mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Core/Data Discovery/Core Filter",
    component: CoreFilter,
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
                component: CORE_FILTER_STORY_DOCS,
            },
        },
    },
    args: createCoreFilterStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: CoreFilter,
            host: createWidgetStoryHostInputs(CORE_FILTER_METADATA, args, {
                onAction: coreFilterHostAction,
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
    args: createCoreFilterStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createCoreFilterStoryArgs(CORE_FILTER_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createCoreFilterStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createCoreFilterStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createCoreFilterStoryArgs(CORE_FILTER_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};

export const LoadingWorkspace: Story = {
    args: createCoreFilterStoryArgs({ loading: true }),
};

export const LoadingWindow: Story = {
    args: createCoreFilterStoryArgs({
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
    args: createCoreFilterStoryArgs({ variant: "preview", loading: true }),
};

export const LoadingContent: Story = {
    args: createCoreFilterStoryArgs(),
    decorators: [
        applicationConfig({
            providers: CORE_FILTER_PENDING_CONTENT_PROVIDERS,
        }),
    ],
};

export const LoadingPartialContent: Story = {
    args: createCoreFilterStoryArgs(),
    decorators: [
        applicationConfig({
            providers: CORE_FILTER_PARTIAL_CONTENT_PROVIDERS,
        }),
    ],
};

export const MockData: Story = {
    args: createCoreFilterStoryArgs(CORE_FILTER_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: CORE_FILTER_FIXTURE_PROVIDERS,
        }),
    ],
};

export const HorizontalLayout: Story = {
    args: createCoreFilterStoryArgs(CORE_FILTER_STORY_PRESETS.horizontal),
    decorators: [
        applicationConfig({
            providers: CORE_FILTER_HORIZONTAL_PROVIDERS,
        }),
    ],
};

export const HorizontalLayoutWide: Story = {
    args: createCoreFilterStoryArgs(CORE_FILTER_STORY_PRESETS.horizontalWide),
    decorators: [
        applicationConfig({
            providers: CORE_FILTER_HORIZONTAL_PROVIDERS,
        }),
    ],
};

export const HorizontalLayoutCompact: Story = {
    args: createCoreFilterStoryArgs(
        CORE_FILTER_STORY_PRESETS.horizontalCompact,
    ),
    decorators: [
        applicationConfig({
            providers: CORE_FILTER_HORIZONTAL_PROVIDERS,
        }),
    ],
};

export const HorizontalLayoutMobile: Story = {
    args: createCoreFilterStoryArgs(CORE_FILTER_STORY_PRESETS.mobile),
    decorators: [
        applicationConfig({
            providers: CORE_FILTER_HORIZONTAL_PROVIDERS,
        }),
    ],
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};

export const HorizontalLayoutEmpty: Story = {
    args: createCoreFilterStoryArgs(CORE_FILTER_STORY_PRESETS.horizontal),
    decorators: [
        applicationConfig({
            providers: CORE_FILTER_HORIZONTAL_EMPTY_PROVIDERS,
        }),
    ],
};

export const ErrorWorkspace: Story = {
    args: createCoreFilterStoryArgs({
        error: "The filter seed service did not respond within the expected time.",
        showRetry: true,
        onRetry: coreFilterFrameRetryAction,
    }),
};

export const ErrorWindow: Story = {
    args: createCoreFilterStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
        error: "The filter seed service did not respond within the expected time.",
        showRetry: true,
        onRetry: coreFilterFrameRetryAction,
    }),
};

export const ContentError: Story = {
    args: createCoreFilterStoryArgs(),
    decorators: [
        applicationConfig({
            providers: CORE_FILTER_FAILING_CONTENT_PROVIDERS,
        }),
    ],
};

export const SavedSnapshots: Story = {
    args: createCoreFilterStoryArgs(CORE_FILTER_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: CORE_FILTER_FIXTURE_PROVIDERS,
        }),
    ],
};

export const DirtySavedSnapshot: Story = {
    args: createCoreFilterStoryArgs(CORE_FILTER_STORY_PRESETS.mockData),
    decorators: [
        applicationConfig({
            providers: CORE_FILTER_DIRTY_SNAPSHOT_PROVIDERS,
        }),
    ],
};

export const SnapshotsDisabled: Story = {
    args: createCoreFilterStoryArgs({
        ...CORE_FILTER_STORY_PRESETS.mockData,
        features: {
            saveStates: {
                enabled: false,
                read: false,
                create: false,
                update: false,
                delete: false,
            },
        },
    }),
    decorators: [
        applicationConfig({
            providers: CORE_FILTER_FIXTURE_PROVIDERS,
        }),
    ],
};

export const SnapshotsReadOnly: Story = {
    args: createCoreFilterStoryArgs({
        ...CORE_FILTER_STORY_PRESETS.mockData,
        features: {
            saveStates: {
                enabled: true,
                read: true,
                create: false,
                update: false,
                delete: false,
            },
        },
    }),
    decorators: [
        applicationConfig({
            providers: CORE_FILTER_FIXTURE_PROVIDERS,
        }),
    ],
};

export const ReadOnlyWidget: Story = {
    args: createCoreFilterStoryArgs({
        ...CORE_FILTER_STORY_PRESETS.mockData,
        readOnly: true,
    }),
    decorators: [
        applicationConfig({
            providers: CORE_FILTER_FIXTURE_PROVIDERS,
        }),
    ],
};
