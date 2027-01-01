import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsAutocomplete } from "./autocomplete";

const meta: Meta<DsAutocomplete> = {
    title: "Forms/Autocomplete",
    parameters: {
        docs: {
            description: {
                component: `\`ds-autocomplete\` from \`@design-system/forms\` is a text input with a filtered suggestion panel, keyboard navigation, loading and no-results states, and Angular forms support.

### When to use

- Use when users type to filter a potentially long list of suggestions and may enter or pick a value.

### When not to use

- Use \`ds-select\` for a fixed option list without typing, and \`ds-tree-select\` for hierarchical choices.
- Use \`ds-input\` for plain text entry.

### How to use

- Set \`options\`, two-way \`value\` and \`open\`, \`label\`, \`hint\`, \`error\`, \`placeholder\`, \`minLength\`, \`loading\`, \`noResultsText\`, \`autoActiveFirstOption\`, \`clearable\`, and \`placement\`; listen to \`changed\`, \`search\`, \`optionSelected\`, and \`cleared\`.
- It has no projection slots and implements \`ControlValueAccessor\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/forms/docs/design-system-components-forms-autocomplete.md`,
            },
        },
    },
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
