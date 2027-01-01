import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsCalendar } from "./calendar";
import type { DsDatepickerValue } from "../datepicker/datepicker";

interface CalendarStoryArgs {
    mode: "single" | "range";
    value: DsDatepickerValue;
    min: string;
    max: string;
    clearable: boolean;
    disabled: boolean;
    readonly: boolean;
    size: "sm" | "md" | "lg";
}

const meta: Meta<CalendarStoryArgs> = {
    title: "Pickers/Calendar",
    parameters: {
        docs: {
            description: {
                component: `\`ds-calendar\` from \`@design-system/pickers\` is an inline calendar for single date and date range selection with keyboard navigation, min and max constraints, and Angular forms support.

### When to use

- Use when the calendar should remain visible inline in a page or panel rather than opening from a form field.

### When not to use

- Use \`ds-datepicker\` for a compact form field that opens the calendar dialog, and \`ds-timepicker\` for time selection.

### How to use

- Set two-way \`value\`, \`mode\`, \`min\`, \`max\`, \`firstDayOfWeek\`, \`locale\`, \`clearable\`, and form state inputs; listen to \`changed\` and \`cleared\`.
- It has no projection slots and implements \`ControlValueAccessor\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/pickers/docs/design-system-components-pickers.md`,
            },
        },
    },
    args: {
        mode: "single",
        value: "2025-03-15",
        min: "",
        max: "",
        clearable: true,
        disabled: false,
        readonly: false,
    },
    argTypes: {
        mode: { control: "inline-radio", options: ["single", "range"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        value: { control: "object" },
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: { imports: [DsCalendar] },
        template: `
            <ds-calendar
                [mode]="mode"
                [(value)]="value"
                [min]="min || undefined"
                [max]="max || undefined"
                [clearable]="clearable"
                [disabled]="disabled"
                [readonly]="readonly"
                [size]="size"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<CalendarStoryArgs>;

export const Single: Story = {};

export const Range: Story = {
    args: {
        mode: "range",
        value: { start: "2025-03-10", end: "2025-03-18" },
    },
};

export const Bounded: Story = {
    args: {
        min: "2025-03-05",
        max: "2025-03-25",
    },
};

export const Disabled: Story = {
    args: { disabled: true },
};

export const Readonly: Story = {
    args: { readonly: true },
};

export const Compact: Story = {
    args: { size: "sm" },
};
