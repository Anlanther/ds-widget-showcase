import {
    argsToTemplate,
    moduleMetadata,
    type Meta,
    type StoryObj,
} from "@storybook/angular-vite";
import { DsBadge } from "../badge/badge";
import { DsButton } from "../button/button";
import {
    DsCard,
    DsCardFooter,
    DsCardHeaderAction,
    type DsCardIconTone,
    type DsCardPadding,
    type DsCardVariant,
} from "./card";
import { DsSize } from "@design-system/tokens";

interface CardArgs {
    heading?: string;
    subheading?: string;
    icon?: string;
    iconTone?: DsCardIconTone;
    variant?: DsCardVariant;
    padding?: DsCardPadding;
    size?: DsSize;
    interactive?: boolean;
    selected?: boolean;
    disabled?: boolean;
    ariaLabel?: string;
    body: string;
    headerActionBadge?: string;
    footerButton?: string;
}

const meta: Meta<CardArgs> = {
    title: "Components/Card",
    component: DsCard,
    decorators: [
        moduleMetadata({
            imports: [DsBadge, DsButton, DsCardFooter, DsCardHeaderAction],
        }),
    ],
    args: {
        heading: "Collaborators",
        subheading: "People with access to this workspace",
        icon: "users",
        variant: "default",
        padding: "md",
        size: "md",
        interactive: false,
        selected: false,
        disabled: false,
        body: "Invite teammates and manage their permissions.",
    },
    argTypes: {
        variant: {
            control: "select",
            options: ["default", "outlined", "elevated", "filled"],
        },
        padding: { control: "select", options: ["none", "sm", "md", "lg"] },
        size: { control: "select", options: ["sm", "md", "lg"] },
        icon: { control: "text" },
        iconTone: {
            control: "select",
            options: [
                "neutral",
                "primary",
                "success",
                "warning",
                "danger",
                "info",
                "outline",
            ],
        },
        body: { control: "text" },
        headerActionBadge: { control: "text" },
        footerButton: { control: "text" },
    },
    render: ({ body, headerActionBadge, footerButton, ...args }) => ({
        props: { ...args, body, headerActionBadge, footerButton },
        template: `
      <ds-card ${argsToTemplate(args)}>
        @if (headerActionBadge) {
          <ds-badge dsCardHeaderAction variant="info">{{ headerActionBadge }}</ds-badge>
        }
        <p>{{ body }}</p>
        @if (footerButton) {
          <ds-button dsCardFooter variant="outline">{{ footerButton }}</ds-button>
        }
      </ds-card>
    `,
    }),
};

export default meta;
type Story = StoryObj<CardArgs>;

export const Default: Story = {
    args: { headerActionBadge: "4", footerButton: "Invite" },
};

export const Elevated: Story = {
    args: { variant: "elevated" },
};

export const Outlined: Story = {
    args: { variant: "outlined" },
};

export const Filled: Story = {
    args: { variant: "filled", padding: "lg" },
};

export const Interactive: Story = {
    args: {
        interactive: true,
        ariaLabel: "Collaborators card",
        footerButton: "Open",
    },
};

export const Selected: Story = {
    args: { interactive: true, selected: true, footerButton: "Open" },
};
