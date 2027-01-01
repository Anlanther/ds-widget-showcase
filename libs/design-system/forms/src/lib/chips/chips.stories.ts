import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsChip } from "./chip";
import { DsChipList } from "./chip-list";

const meta: Meta<DsChipList> = {
    title: "Forms/Chips",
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
