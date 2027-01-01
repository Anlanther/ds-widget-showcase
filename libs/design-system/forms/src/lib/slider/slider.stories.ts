import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsSlider } from "./slider";

const meta: Meta<DsSlider> = {
    title: "Forms/Slider",
    parameters: {
        docs: {
            description: {
                component: `\`ds-slider\` from \`@design-system/forms\` is a single-value or range slider with labels, value formatting, and Angular forms support.

### When to use

- Use for selecting a numeric value or range from a bounded interval where approximate adjustment is acceptable.

### When not to use

- Use \`ds-input\` with \`type="number"\` for precise numeric entry.
- Use \`ds-select\` or \`ds-radio-group\` for discrete fixed options.

### How to use

- Set two-way \`value\`, \`min\`, \`max\`, \`step\`, \`range\`, \`label\`, \`hint\`, \`error\`, \`showValue\`, \`formatValue\`, \`startLabel\`, \`endLabel\`, and form state inputs; listen to \`changed\`.
- It has no projection slots and implements \`ControlValueAccessor\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/forms/docs/design-system-components-forms-controls.md`,
            },
        },
    },
    component: DsSlider,
    args: {
        label: "Volume",
        value: 40,
        min: 0,
        max: 100,
        step: 1,
        range: false,
        showValue: true,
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
        value: { control: "object" },
    },
};

export default meta;
type Story = StoryObj<DsSlider>;

export const Default: Story = {};

export const Range: Story = {
    args: {
        label: "Price range",
        range: true,
        value: [25, 75],
        showValue: true,
    },
};

export const WithError: Story = {
    args: {
        label: "Budget",
        value: 0,
        invalid: true,
        error: "Budget must be greater than zero.",
    },
};

export const Disabled: Story = {
    args: { disabled: true },
};
