import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsSelect } from "./select";

const meta: Meta<DsSelect> = {
    title: "Forms/Select",
    parameters: {
        docs: {
            description: {
                component: `\`ds-select\` from \`@design-system/forms\` is a combobox trigger with a portaled listbox panel, single or multiple selection, optional clear, and Angular forms support.

### When to use

- Use for selecting one or more options from a fixed list, especially when the list is long or the field is part of a form.

### When not to use

- Use \`ds-radio-group\` for a short visible set of exclusive choices, and \`ds-autocomplete\` when users should type to filter.
- Use \`ds-tree-select\` for hierarchical options and \`ds-menu\` for command menus.

### How to use

- Set \`options\`, two-way \`value\` and \`open\`, \`multiple\`, \`closeOnSelect\`, \`placeholder\`, \`emptyText\`, \`label\`, \`hint\`, \`error\`, \`clearable\`, \`placement\`, and form state inputs; listen to \`changed\`, \`opened\`, \`closed\`, and \`cleared\`.
- It has no projection slots and implements \`ControlValueAccessor\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/forms/docs/design-system-components-forms-selection.md`,
            },
        },
    },
    component: DsSelect,
    args: {
        label: "Environment",
        placeholder: "Select an environment",
        value: "staging",
        multiple: false,
        clearable: true,
        disabled: false,
        readonly: false,
        required: false,
        invalid: false,
        options: [
            { value: "production", label: "Production", description: "Live traffic" },
            { value: "staging", label: "Staging", description: "Pre-release checks" },
            { value: "development", label: "Development", description: "Local testing" },
            { value: "legacy", label: "Legacy", disabled: true },
        ],
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        options: { control: "object" },
        value: { control: "object" },
        multiple: { control: "boolean" },
    },
};

export default meta;
type Story = StoryObj<DsSelect>;

export const Default: Story = {};

export const Multiple: Story = {
    args: {
        label: "Regions",
        multiple: true,
        value: ["us-east", "eu-west"],
        options: [
            { value: "us-east", label: "US East" },
            { value: "eu-west", label: "EU West" },
            { value: "ap-south", label: "AP South" },
        ],
    },
};

export const WithError: Story = {
    args: {
        value: null,
        required: true,
        error: "Select an environment to continue.",
    },
};

export const Disabled: Story = {
    args: { disabled: true },
};
