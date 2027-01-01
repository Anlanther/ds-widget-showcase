import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsAutocomplete } from "./autocomplete";

const meta: Meta<DsAutocomplete> = {
    title: "Forms/Autocomplete",
    component: DsAutocomplete,
    args: {
        label: "Assign reviewer",
        placeholder: "Start typing a name",
        value: "",
        prefixIcon: "search",
        clearable: true,
        disabled: false,
        readonly: false,
        required: false,
        invalid: false,
        loading: false,
        minLength: 1,
        options: [
            { value: "ada", label: "Ada Lovelace", description: "Engineering" },
            { value: "grace", label: "Grace Hopper", description: "Architecture" },
            { value: "linus", label: "Linus Torvalds", description: "Platform" },
            { value: "margaret", label: "Margaret Hamilton", description: "Systems" },
        ],
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        options: { control: "object" },
    },
};

export default meta;
type Story = StoryObj<DsAutocomplete>;

export const Default: Story = {};

export const WithValue: Story = {
    args: { value: "ada" },
};

export const WithError: Story = {
    args: {
        value: "unknown",
        required: true,
        error: "Choose an existing reviewer.",
    },
};

export const Loading: Story = {
    args: { loading: true, value: "a" },
};
