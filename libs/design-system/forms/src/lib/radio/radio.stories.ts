import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsRadioGroup } from "./radio";

const meta: Meta<DsRadioGroup> = {
    title: "Forms/Radio Group",
    parameters: {
        docs: {
            description: {
                component: `\`ds-radio-group\` from \`@design-system/forms\` renders an accessible radio group fieldset for selecting one option and implements \`ControlValueAccessor\`.

### When to use

- Use when users must choose exactly one option from a short, visible set of choices.

### When not to use

- Use \`ds-checkbox\` or \`ds-chip-list\` for multiple selections, and \`ds-toggle\` for a single immediate on/off setting.
- Use \`ds-button-toggle-group\` for a local mode switch, and \`ds-select\` when options are long or numerous.

### How to use

- Set \`options\`, two-way \`value\`, \`label\`, \`hint\`, \`error\`, \`orientation\`, and form state inputs; listen to \`changed\`.
- It has no projection slots and implements \`ControlValueAccessor\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/forms/docs/design-system-components-forms-choices.md`,
            },
        },
    },
    component: DsRadioGroup,
    args: {
        label: "Notification frequency",
        value: "weekly",
        orientation: "vertical",
        required: true,
        disabled: false,
        invalid: false,
        options: [
            { value: "daily", label: "Daily" },
            { value: "weekly", label: "Weekly", description: "Every Monday morning." },
            { value: "monthly", label: "Monthly" },
            { value: "never", label: "Never", disabled: true },
        ],
    },
    argTypes: {
        orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        options: { control: "object" },
    },
};

export default meta;
type Story = StoryObj<DsRadioGroup>;

export const Default: Story = {};

export const Horizontal: Story = {
    args: { orientation: "horizontal" },
};

export const WithError: Story = {
    args: {
        value: null,
        error: "Choose a notification frequency.",
    },
};
