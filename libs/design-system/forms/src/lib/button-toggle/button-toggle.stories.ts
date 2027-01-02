import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsButtonToggleGroup } from "./button-toggle";

const meta: Meta<DsButtonToggleGroup> = {
    title: "Forms/Button Toggle",
    parameters: {
        docs: {
            description: {
                component: `\`ds-button-toggle-group\` from \`@design-system/forms\` is a group of selectable buttons for single or multiple selection, with Angular forms support.

### When to use

- Use for a short, mutually exclusive local mode or presentation choice inside one widget or toolbar where the destination does not change and state is component-local, such as editable and server-paged grid modes; use \`ds-select\` for long local mode lists that would overflow.

### When not to use

- Use \`ds-tabs\` for navigable peer content destinations or page-level sections, and \`ds-button\` for command actions.
- Use \`ds-chip-list\`, \`ds-select\`, or \`ds-input\` to filter a collection, and do not use it as segmented navigation.

### How to use

- Set \`options\`, two-way \`value\`, \`selectionMode\`, \`allowDeselect\`, \`label\`, \`hint\`, \`error\`, \`orientation\`, \`fullWidth\`, and form state inputs; listen to \`changed\`.
- It has no projection slots and implements \`ControlValueAccessor\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/forms/docs/design-system-components-forms-choices.md
- docs/design-system.md`,
            },
        },
    },
    component: DsButtonToggleGroup,
    args: {
        label: "Text alignment",
        value: "left",
        selectionMode: "single",
        orientation: "horizontal",
        disabled: false,
        required: false,
        invalid: false,
        options: [
            {
                value: "left",
                label: "Left",
                icon: "chevron-left",
                testId: "alignment-left",
            },
            { value: "center", label: "Center", testId: "alignment-center" },
            {
                value: "right",
                label: "Right",
                icon: "chevron-right",
                testId: "alignment-right",
            },
        ],
    },
    argTypes: {
        selectionMode: {
            control: "inline-radio",
            options: ["single", "multiple"],
        },
        orientation: {
            control: "inline-radio",
            options: ["horizontal", "vertical"],
        },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        options: { control: "object" },
        value: { control: "object" },
    },
};

export default meta;
type Story = StoryObj<DsButtonToggleGroup>;

export const Default: Story = {};

export const Vertical: Story = {
    args: { orientation: "vertical" },
};

export const RequiredSelection: Story = {
    args: { allowDeselect: false },
};

export const Multiple: Story = {
    args: {
        label: "Formatting",
        selectionMode: "multiple",
        value: ["bold"],
        options: [
            { value: "bold", label: "Bold" },
            { value: "italic", label: "Italic" },
            { value: "underline", label: "Underline" },
        ],
    },
};

export const WithError: Story = {
    args: { value: null, error: "Pick an alignment." },
};
