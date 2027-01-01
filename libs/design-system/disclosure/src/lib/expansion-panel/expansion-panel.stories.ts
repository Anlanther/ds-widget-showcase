import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsAccordion } from "../accordion/accordion";
import { DsExpansionPanel } from "./expansion-panel";

const meta: Meta<DsExpansionPanel> = {
    title: "Disclosure/Expansion Panel",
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
