import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsTimepicker } from "./timepicker";

interface TimepickerStoryArgs {
    label: string;
    value: string | null;
    placeholder: string;
    clearable: boolean;
    disabled: boolean;
    readonly: boolean;
    required: boolean;
    invalid: boolean;
    error?: string;
    showSeconds: boolean;
    hourCycle: "h23" | "h12";
    size: "sm" | "md" | "lg";
}

const meta: Meta<TimepickerStoryArgs> = {
    title: "Pickers/Timepicker",
    parameters: {
        docs: {
            description: {
                component: `\`ds-timepicker\` from \`@design-system/pickers\` is a form field time picker with an hour, minute, and optional second selection dialog, 12 and 24 hour cycles, clear action, and Angular forms support.

### When to use

- Use for form fields that require choosing a time of day.

### When not to use

- Use \`ds-datepicker\` or \`ds-calendar\` for date selection, and \`ds-input\` for free-form text.

### How to use

- Set two-way \`value\` and \`open\`, \`showSeconds\`, \`hourCycle\`, \`label\`, \`hint\`, \`error\`, \`placeholder\`, \`clearable\`, \`placement\`, and form state inputs; configure hour, minute, second, and dialog action labels as needed.
- Listen to \`changed\`, \`cleared\`, \`opened\`, \`closed\`, \`focused\`, and \`blurred\`.
- It has no projection slots and implements \`ControlValueAccessor\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/pickers/docs/design-system-components-pickers.md`,
            },
        },
    },
    args: {
        label: "Start time",
        value: "09:30",
        placeholder: "Select time",
        clearable: true,
        disabled: false,
        readonly: false,
        required: false,
        invalid: false,
        showSeconds: false,
        hourCycle: "h23",
    },
    argTypes: {
        hourCycle: { control: "inline-radio", options: ["h23", "h12"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: { imports: [DsTimepicker] },
        template: `
            <ds-timepicker
                [(value)]="value"
                [label]="label"
                [placeholder]="placeholder"
                [clearable]="clearable"
                [disabled]="disabled"
                [readonly]="readonly"
                [required]="required"
                [invalid]="invalid"
                [error]="error"
                [showSeconds]="showSeconds"
                [hourCycle]="hourCycle"
                [size]="size"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<TimepickerStoryArgs>;

export const Default: Story = {};

export const TwelveHour: Story = {
    args: { value: "14:45", hourCycle: "h12" },
};

export const WithSeconds: Story = {
    args: { value: "09:30:15", showSeconds: true },
};

export const WithError: Story = {
    args: { value: null, required: true, error: "Choose a start time." },
};
