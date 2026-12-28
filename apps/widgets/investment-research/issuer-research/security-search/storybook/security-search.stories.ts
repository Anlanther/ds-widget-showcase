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
import { SecuritySearch } from "../src/app/security-search";
import SECURITY_SEARCH_WIDGET_METADATA from "../src/app/constants/security-search.metadata";
import {
    SECURITY_SEARCH_STORY_PRESETS,
    createSecuritySearchStoryArgs,
    securitySearchHostAction,
} from "./security-search.mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Investment Research/Issuer Research/Security Search",
    component: SecuritySearch,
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
                component: SECURITY_SEARCH_WIDGET_METADATA.description,
            },
        },
    },
    args: createSecuritySearchStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: SecuritySearch,
            host: createWidgetStoryHostInputs(
                SECURITY_SEARCH_WIDGET_METADATA,
                args,
                { onAction: securitySearchHostAction },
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
    args: createSecuritySearchStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createSecuritySearchStoryArgs(SECURITY_SEARCH_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createSecuritySearchStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createSecuritySearchStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createSecuritySearchStoryArgs(SECURITY_SEARCH_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
