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
import { PortfolioExposure } from "../src/app/portfolio-exposure";
import PORTFOLIO_EXPOSURE_WIDGET_METADATA from "../src/app/constants/portfolio-exposure.metadata";
import {
    PORTFOLIO_EXPOSURE_STORY_PRESETS,
    createPortfolioExposureStoryArgs,
    portfolioExposureHostAction,
} from "./portfolio-exposure.mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Portfolio Management/Portfolio Analysis/Portfolio Exposure",
    component: PortfolioExposure,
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
                component: PORTFOLIO_EXPOSURE_WIDGET_METADATA.description,
            },
        },
    },
    args: createPortfolioExposureStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: PortfolioExposure,
            host: createWidgetStoryHostInputs(
                PORTFOLIO_EXPOSURE_WIDGET_METADATA,
                args,
                { onAction: portfolioExposureHostAction },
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
    args: createPortfolioExposureStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createPortfolioExposureStoryArgs(
        PORTFOLIO_EXPOSURE_STORY_PRESETS.compact,
    ),
};

export const Collapsed: Story = {
    args: createPortfolioExposureStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createPortfolioExposureStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createPortfolioExposureStoryArgs(
        PORTFOLIO_EXPOSURE_STORY_PRESETS.mobile,
    ),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
