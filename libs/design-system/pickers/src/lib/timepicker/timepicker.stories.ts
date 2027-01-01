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
