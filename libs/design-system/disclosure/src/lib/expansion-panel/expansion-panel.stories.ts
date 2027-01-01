import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsAccordion } from "../accordion/accordion";
import { DsExpansionPanel } from "./expansion-panel";

const meta: Meta<DsExpansionPanel> = {
    title: "Disclosure/Expansion Panel",
    parameters: {
        docs: {
            description: {
                component: `\`ds-expansion-panel\` from \`@design-system/disclosure\` is a collapsible titled panel with an optional subtitle, leading icon, header action slot, and body content; \`ds-accordion\` coordinates multiple panels.

### When to use

- Use for collapsible sections such as settings groups, FAQs, and progressive disclosure of detail content; wrap panels in \`ds-accordion\` when only one panel should be open at a time.

### When not to use

- Use \`ds-tabs\` for peer content destinations that switch the main content region, and \`ds-dialog\` or \`ds-bottom-sheet\` for blocking content.
- Use \`ds-card\` for content that should stay visible.

### How to use

- Set \`title\`, \`subtitle\`, \`icon\`, two-way \`expanded\`, \`disabled\`, \`hideToggle\`, and \`variant\`; project body content by default and header actions with \`[dsExpansionPanelAction]\`.
- On \`ds-accordion\`, set \`multi\` to allow multiple open panels.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/disclosure/docs/design-system-components-disclosure.md`,
            },
        },
    },
    component: DsExpansionPanel,
    args: {
        title: "Delivery options",
        subtitle: "Choose when and how your order arrives.",
        icon: "inbox",
        expanded: true,
        disabled: false,
        hideToggle: false,
        variant: "default",
    },
    argTypes: {
        variant: {
            control: "select",
            options: ["default", "flat", "outlined"],
        },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        expanded: { control: "boolean" },
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: { imports: [DsExpansionPanel] },
        template: `
            <ds-expansion-panel
                [(expanded)]="expanded"
                [title]="title"
                [subtitle]="subtitle"
                [icon]="icon"
                [disabled]="disabled"
                [hideToggle]="hideToggle"
                [variant]="variant"
                [size]="size"
            >
                <p style="margin: 0;">
                    Standard delivery takes 3 to 5 business days. Express delivery arrives next business day.
                </p>
            </ds-expansion-panel>
        `,
    }),
};

export default meta;
type Story = StoryObj<DsExpansionPanel>;

export const Default: Story = {};

export const Collapsed: Story = {
    args: { expanded: false },
};

export const Disabled: Story = {
    args: { disabled: true },
};

export const Accordion: Story = {
    render: () => ({
        props: { accountOpen: true, billingOpen: false, multi: false },
        moduleMetadata: { imports: [DsAccordion, DsExpansionPanel] },
        template: `
            <ds-accordion [multi]="multi">
                <ds-expansion-panel
                    title="Account"
                    subtitle="Profile and login details"
                    [(expanded)]="accountOpen"
                >
                    <p style="margin: 0;">Manage your profile, email address, and password.</p>
                </ds-expansion-panel>
                <ds-expansion-panel
                    title="Billing"
                    subtitle="Plans and invoices"
                    [(expanded)]="billingOpen"
                >
                    <p style="margin: 0;">Update payment methods and download invoices.</p>
                </ds-expansion-panel>
                <ds-expansion-panel title="Notifications" subtitle="Email preferences">
                    <p style="margin: 0;">Choose which updates you want to receive.</p>
                </ds-expansion-panel>
            </ds-accordion>
        `,
    }),
};
