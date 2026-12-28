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
import { CoreFilter } from "../src/app/core-filter";
import CORE_FILTER_METADATA from "../src/app/constants/core-filter.metadata";
import {
    CORE_FILTER_STORY_PRESETS,
    coreFilterHostAction,
    createCoreFilterStoryArgs,
} from "./core-filter.mocks";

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
                component: CORE_FILTER_METADATA.description,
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
