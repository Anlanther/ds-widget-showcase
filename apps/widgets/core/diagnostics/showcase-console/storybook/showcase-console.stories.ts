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
import { ShowcaseConsole } from "../src/app/showcase-console";
import SHOWCASE_CONSOLE_WIDGET_METADATA from "../src/app/constants/showcase-console.metadata";
import {
    SHOWCASE_CONSOLE_STORY_PRESETS,
    createShowcaseConsoleStoryArgs,
    showcaseConsoleHostAction,
} from "./showcase-console.mocks";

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
                component: SHOWCASE_CONSOLE_WIDGET_METADATA.description,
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
