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
    type DsCardIconPosition,
    type DsCardIconTone,
    type DsCardPadding,
    type DsCardSizing,
    type DsCardVariant,
} from "./card";
import { DS_DEFAULT_THEME_TOKENS, DsSize } from "@design-system/tokens";
import type { DsHeaderLevel } from "../header/header";

const accentToneOptions = Object.keys(DS_DEFAULT_THEME_TOKENS.accents);

interface CardArgs {
    heading?: string;
    headingLevel?: DsHeaderLevel;
    subheading?: string;
    icon?: string;
    iconTone?: DsCardIconTone;
    iconPosition?: DsCardIconPosition;
    accentTone?: string;
    variant?: DsCardVariant;
    padding?: DsCardPadding;
    sizing?: DsCardSizing;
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
    parameters: {
        docs: {
            description: {
                component: `\`ds-card\` from \`@design-system/ui\` is a surface container for grouped content with an optional header, header action and footer slots, variants, accent line, and interactive selection.

### When to use

- Use to group related content, summaries, or actions as a self-contained surface in pages, grids, and widgets.

### When not to use

- Use \`ds-stack\`, \`ds-inline\`, or \`ds-grid-list\` for layout without a surface, and \`ds-list-item\` for compact row lists.
- Use \`ds-dialog\` for blocking content.

### How to use

- Set \`heading\`, \`subheading\`, \`icon\`, \`variant\`, \`padding\`, \`sizing\`, \`interactive\`, \`selected\`, and \`accentTone\`; project body content by default, \`[dsCardHeaderAction]\` into the header, and \`[dsCardFooter]\` into the footer.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/ui/docs/design-system-components-containers.md
- libs/design-system/layout/docs/design-system-components-layout.md`,
            },
        },
    },
    component: DsCard,
    decorators: [
        moduleMetadata({
            imports: [DsBadge, DsButton, DsCardFooter, DsCardHeaderAction],
        }),
    ],
    args: {
        heading: "Collaborators",
        headingLevel: 2,
        subheading: "People with access to this workspace",
        icon: "users",
        iconPosition: "start",
        variant: "default",
        padding: "md",
        sizing: "content",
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
        sizing: { control: "select", options: ["content", "fill"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        icon: { control: "text" },
        iconPosition: { control: "select", options: ["start", "end"] },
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
        accentTone: {
            control: "select",
            options: accentToneOptions,
        },
        headingLevel: { control: "select", options: [1, 2, 3, 4, 5, 6] },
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

export const FillSizing: Story = {
    args: {
        sizing: "fill",
        heading: "Fill sizing",
        subheading: "Stretches to the height of its container",
        footerButton: "Open",
    },
    render: ({ body, headerActionBadge, footerButton, ...args }) => ({
        props: { ...args, body, headerActionBadge, footerButton },
        template: `
      <div style="height: 14rem; display: flex;">
        <ds-card ${argsToTemplate(args)}>
          @if (headerActionBadge) {
            <ds-badge dsCardHeaderAction variant="info">{{ headerActionBadge }}</ds-badge>
          }
          <p>{{ body }}</p>
          @if (footerButton) {
            <ds-button dsCardFooter variant="outline">{{ footerButton }}</ds-button>
          }
        </ds-card>
      </div>
    `,
    }),
};

export const AccentTones: Story = {
    render: () => ({
        props: {
            tones: accentToneOptions.filter((tone) => tone !== "neutral"),
            body: "The accent line uses the matching palette token.",
        },
        template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: var(--ds-space-4);">
        @for (tone of tones; track tone) {
          <ds-card variant="outlined" [heading]="tone" [accentTone]="tone">
            <p>{{ body }}</p>
          </ds-card>
        }
      </div>
    `,
    }),
};

export const NeutralAccentFallback: Story = {
    args: {
        variant: "outlined",
        accentTone: "unknown-accent",
    },
};
