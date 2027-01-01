import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsDatepicker, DsDatepickerValue } from "./datepicker";

interface DatepickerStoryArgs {
    mode: "single" | "range";
    value: DsDatepickerValue;
    open: boolean;
    label: string;
    min: string;
    max: string;
    clearable: boolean;
    disabled: boolean;
    readonly: boolean;
    required: boolean;
    invalid: boolean;
    error?: string;
    closeOnSelect: boolean;
    size: "sm" | "md" | "lg";
}

const meta: Meta<DatepickerStoryArgs> = {
    title: "Pickers/Datepicker",
    args: {
        mode: "single",
        value: "2025-03-15",
        open: false,
        label: "Due date",
        min: "",
        max: "",
        clearable: true,
        disabled: false,
        readonly: false,
        required: false,
        invalid: false,
        closeOnSelect: true,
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
        moduleMetadata: { imports: [DsDatepicker] },
        template: `
            <ds-datepicker
                [mode]="mode"
                [(value)]="value"
                [(open)]="open"
                [label]="label"
                [min]="min || undefined"
                [max]="max || undefined"
                [clearable]="clearable"
                [disabled]="disabled"
                [readonly]="readonly"
                [required]="required"
                [invalid]="invalid"
                [error]="error"
                [closeOnSelect]="closeOnSelect"
                [size]="size"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<DatepickerStoryArgs>;

export const Default: Story = {};

export const Open: Story = {
    args: { open: true },
};

export const Range: Story = {
    args: {
        mode: "range",
        label: "Reporting period",
        value: { start: "2025-03-10", end: "2025-03-18" },
    },
};

export const RangeOpen: Story = {
    args: {
        mode: "range",
        label: "Reporting period",
        value: { start: "2025-03-10", end: null },
        open: true,
    },
};

export const WithError: Story = {
    args: {
        value: null,
        required: true,
        error: "Choose a due date.",
    },
};
