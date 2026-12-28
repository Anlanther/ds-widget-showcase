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
import { CoreGrid } from "../src/app/core-grid";
import CORE_GRID_WIDGET_METADATA from "../src/app/constants/core-grid.metadata";
import {
    CORE_GRID_STORY_PRESETS,
    coreGridHostAction,
    createCoreGridStoryArgs,
} from "./core-grid.mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Core/Data Display/Core Grid",
    component: CoreGrid,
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
                component: CORE_GRID_WIDGET_METADATA.description,
            },
        },
    },
    args: createCoreGridStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: CoreGrid,
            host: createWidgetStoryHostInputs(CORE_GRID_WIDGET_METADATA, args, {
                onAction: coreGridHostAction,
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
    args: createCoreGridStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createCoreGridStoryArgs(CORE_GRID_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createCoreGridStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createCoreGridStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createCoreGridStoryArgs(CORE_GRID_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
