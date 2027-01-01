import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsChip } from "./chip";
import { DsChipList } from "./chip-list";

const meta: Meta<DsChipList> = {
    title: "Forms/Chips",
    parameters: {
        docs: {
            description: {
                component: `\`ds-chip-list\` from \`@design-system/forms\` manages a group of selectable and optionally removable chips with single or multiple selection and Angular forms support; \`ds-chip\` renders one chip.

### When to use

- Use for selectable tags, filters, and compact multi-select options in forms and toolbars.

### When not to use

- Use \`ds-badge\` for static metadata labels, and \`ds-select\` or \`ds-autocomplete\` for long option lists.
- Use \`ds-button\` for command actions and \`ds-tabs\` for navigation.

### How to use

- On \`ds-chip-list\`, set \`options\`, two-way \`value\`, \`selectionMode\`, \`removable\`, \`removeLabel\`, \`label\`, \`hint\`, \`error\`, and form states; listen to \`changed\` and \`removed\`.
- For standalone \`ds-chip\`, set \`label\` or project content, and use \`selected\`, \`selectable\`, \`interactive\`, \`removable\`, \`icon\`, \`variant\`, and \`activated\`/\`removed\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/forms/docs/design-system-components-forms-selection.md`,
            },
        },
    },
    component: DsChipList,
    args: {
        label: "Filters",
        selectionMode: "multiple",
        value: ["design"],
        removable: true,
        disabled: false,
        required: false,
        invalid: false,
        options: [
            { value: "design", label: "Design" },
            { value: "engineering", label: "Engineering" },
            { value: "marketing", label: "Marketing" },
            { value: "archived", label: "Archived", disabled: true },
        ],
    },
    argTypes: {
        selectionMode: { control: "inline-radio", options: ["single", "multiple"] },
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
type Story = StoryObj<DsChipList>;

export const Default: Story = {};

export const SingleSelection: Story = {
    args: {
        selectionMode: "single",
        value: "engineering",
        removable: false,
        options: [
            { value: "design", label: "Design" },
            { value: "engineering", label: "Engineering" },
            { value: "marketing", label: "Marketing" },
        ],
    },
};

export const WithError: Story = {
    args: { value: [], error: "Select at least one tag." },
};

export const StandaloneChip: Story = {
    render: () => ({
        props: { selected: false },
        moduleMetadata: { imports: [DsChip] },
        template: `
            <div style="display: flex; gap: var(--ds-space-3); flex-wrap: wrap;">
                <ds-chip label="Default" />
                <ds-chip label="Selected" [selected]="true" />
                <ds-chip label="With icon" icon="tag" />
                <ds-chip label="Removable" [removable]="true" />
                <ds-chip label="Disabled" [disabled]="true" />
                <ds-chip label="Primary" variant="primary" />
            </div>
        `,
    }),
};
