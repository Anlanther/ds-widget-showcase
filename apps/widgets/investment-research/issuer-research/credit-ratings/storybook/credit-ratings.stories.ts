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
import { CreditRatings } from "../src/app/credit-ratings";
import CREDIT_RATINGS_WIDGET_METADATA from "../src/app/constants/credit-ratings.metadata";
import {
    CREDIT_RATINGS_STORY_PRESETS,
    createCreditRatingsStoryArgs,
    creditRatingsHostAction,
} from "./credit-ratings.mocks";

const meta: Meta<WidgetStoryHostArgs> = {
    title: "Widgets/Investment Research/Issuer Research/Credit Ratings",
    component: CreditRatings,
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
                component: CREDIT_RATINGS_WIDGET_METADATA.description,
            },
        },
    },
    args: createCreditRatingsStoryArgs(),
    argTypes: widgetStoryArgTypes,
    render: (args) => ({
        props: {
            component: CreditRatings,
            host: createWidgetStoryHostInputs(
                CREDIT_RATINGS_WIDGET_METADATA,
                args,
                { onAction: creditRatingsHostAction },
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
    args: createCreditRatingsStoryArgs({
        variant: "window",
        movable: true,
        canMaximize: true,
        canClose: true,
        collapsible: false,
        manageable: false,
    }),
};

export const CompactFrame: Story = {
    args: createCreditRatingsStoryArgs(CREDIT_RATINGS_STORY_PRESETS.compact),
};

export const Collapsed: Story = {
    args: createCreditRatingsStoryArgs({ collapsed: true }),
};

export const Manageable: Story = {
    args: createCreditRatingsStoryArgs({ manageable: true }),
};

export const MobileViewport: Story = {
    args: createCreditRatingsStoryArgs(CREDIT_RATINGS_STORY_PRESETS.mobile),
    parameters: {
        viewport: {
            defaultViewport: "mobilePortrait",
        },
    },
};
