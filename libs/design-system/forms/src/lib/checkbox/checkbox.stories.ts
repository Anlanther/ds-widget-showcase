import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsCheckbox } from "./checkbox";

const meta: Meta<DsCheckbox> = {
    title: "Forms/Checkbox",
    parameters: {
        docs: {
            description: {
                component: `\`ds-checkbox\` from \`@design-system/forms\` is a checkbox with checked, indeterminate, readonly, invalid, and Angular forms support.

### When to use

- Use for binary or multi-select form choices, including parent controls that show an indeterminate state.

### When not to use

- Use \`ds-toggle\` for immediate on/off settings where a switch reads more clearly, and \`ds-checkbox-tree\` for hierarchical multi-select.
- Use \`ds-radio-group\` for exclusive choices.

### How to use

- Set \`label\`, \`description\`, \`hint\`, \`error\`, two-way \`checked\` and \`indeterminate\`, plus form state inputs; listen to \`changed\`.
- It has no projection slots and implements \`ControlValueAccessor\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/forms/docs/design-system-components-forms-controls.md`,
            },
        },
    },
    component: DsCheckbox,
    args: {
        label: "Email notifications",
        description: "Send weekly summary updates.",
        checked: true,
        indeterminate: false,
        disabled: false,
        readonly: false,
        required: false,
        invalid: false,
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        checked: { control: "boolean" },
        indeterminate: { control: "boolean" },
    },
};

export default meta;
type Story = StoryObj<DsCheckbox>;

export const Default: Story = {};

export const Indeterminate: Story = {
    args: { checked: false, indeterminate: true },
};

export const WithError: Story = {
    args: {
        checked: false,
        error: "You must accept the terms to continue.",
        description: undefined,
    },
};

export const WithHint: Story = {
    args: {
        checked: false,
        hint: "You can change this later in settings.",
        description: undefined,
    },
};

export const Disabled: Story = {
    args: { disabled: true },
};
