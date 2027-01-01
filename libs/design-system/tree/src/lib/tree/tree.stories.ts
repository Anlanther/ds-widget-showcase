import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsBadge, DsIcon, DsIconButton } from "@design-system/ui";
import { DsTreeEnd, DsTreeStart } from "./tree.slots";
import { DsTree } from "./tree";
import type { DsTreeItem } from "./tree.types";

const NODES: readonly DsTreeItem[] = [
    {
        id: "workspace",
        label: "Workspace",
        icon: "layers",
        children: [
            {
                id: "design",
                label: "Design",
                icon: "palette",
                children: [
                    { id: "tokens", label: "Tokens", icon: "sliders" },
                    { id: "components", label: "Components", icon: "grid" },
                    {
                        id: "patterns",
                        label: "Patterns",
                        icon: "sparkles",
                        children: [
                            { id: "forms", label: "Forms" },
                            { id: "navigation", label: "Navigation" },
                        ],
                    },
                ],
            },
            {
                id: "engineering",
                label: "Engineering",
                icon: "code",
                children: [
                    { id: "web", label: "Web app", icon: "activity" },
                    { id: "packages", label: "Packages", icon: "database" },
                ],
            },
        ],
    },
    {
        id: "archive",
        label: "Archive",
        icon: "inbox",
        showEndItems: false,
        children: [{ id: "legacy", label: "Legacy", icon: "folder" }],
    },
    {
        id: "system",
        label: "System",
        icon: "lock",
        canAddChild: false,
        canEdit: false,
        canDelete: false,
    },
];

const ALL_EXPANDED = [
    "workspace",
    "design",
    "patterns",
    "engineering",
    "archive",
];

interface TreeStoryArgs {
    nodes: readonly DsTreeItem[];
    expandedIds: string[];
    selectedId: string | null;
    draggable: boolean;
    dropInside: boolean;
    creatable: boolean;
    editable: boolean;
    deletable: boolean;
    showStartItems: boolean;
    showEndItems: boolean;
    showAddRoot: boolean;
    disabled: boolean;
    readonly: boolean;
    size: "sm" | "md" | "lg";
    maxHeight: string;
    ariaLabel: string;
    emptyText: string;
    showSlots: boolean;
}

const BASE_TEMPLATE = `
    <ds-tree
        [(nodes)]="nodes"
        [(expandedIds)]="expandedIds"
        [(selectedId)]="selectedId"
        [draggable]="draggable"
        [dropInside]="dropInside"
        [creatable]="creatable"
        [editable]="editable"
        [deletable]="deletable"
        [showStartItems]="showStartItems"
        [showEndItems]="showEndItems"
        [showAddRoot]="showAddRoot"
        [disabled]="disabled"
        [readonly]="readonly"
        [size]="size"
        [maxHeight]="maxHeight || undefined"
        [ariaLabel]="ariaLabel"
        [emptyText]="emptyText"
    />
`;

const SLOT_TEMPLATE = `
    <ds-tree
        [(nodes)]="nodes"
        [(expandedIds)]="expandedIds"
        [(selectedId)]="selectedId"
        [draggable]="draggable"
        [dropInside]="dropInside"
        [creatable]="creatable"
        [editable]="editable"
        [deletable]="deletable"
        [showStartItems]="showStartItems"
        [showEndItems]="showEndItems"
        [showAddRoot]="showAddRoot"
        [disabled]="disabled"
        [readonly]="readonly"
        [size]="size"
        [maxHeight]="maxHeight || undefined"
        [ariaLabel]="ariaLabel"
        [emptyText]="emptyText"
    >
        <ng-template dsTreeStart let-node>
            <ds-badge variant="info" [label]="node.id" />
        </ng-template>
        <ng-template dsTreeEnd let-node>
            <ds-badge
                variant="outline"
                [label]="(node.children?.length ?? 0) + ' children'"
            />
        </ng-template>
    </ds-tree>
`;

const meta: Meta<TreeStoryArgs> = {
    title: "Tree/Draggable tree",
    parameters: {
        docs: {
            description: {
                component: `\`ds-tree\` from \`@design-system/tree\` is a configurable hierarchical tree with optional drag-and-drop reordering, inline CRUD editing, node start and end slots, keyboard navigation, and accessibility states.

### When to use

- Use for editable, reorderable, or navigable hierarchies such as workspaces, folders, or categories.

### When not to use

- Use \`ds-checkbox-tree\` for cascading leaf selection, \`ds-tree-select\` for a dropdown hierarchy field, and \`ds-list\` or \`ds-nav-list\` for flat lists.

### How to use

- Set two-way \`nodes\`, \`expandedIds\`, and \`selectedId\`, plus \`draggable\`, \`dropInside\`, \`creatable\`, \`editable\`, \`deletable\`, \`showStartItems\`, \`showEndItems\`, \`showAddRoot\`, \`disabled\`, \`readonly\`, \`maxHeight\`, labels, \`emptyText\`, and \`itemFactory\`; project node content with \`[dsTreeStart]\` and \`[dsTreeEnd]\` templates, and listen to \`nodeCreate\`, \`nodeRename\`, \`nodeDelete\`, \`nodeMove\`, \`nodeSelect\`, and \`nodeToggle\`.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/tree/docs/design-system-components-tree.md`,
            },
        },
    },
    args: {
        nodes: NODES,
        expandedIds: ["workspace", "design"],
        selectedId: null,
        draggable: true,
        dropInside: true,
        creatable: false,
        editable: false,
        deletable: false,
        showStartItems: true,
        showEndItems: true,
        showAddRoot: true,
        disabled: false,
        readonly: false,
        maxHeight: "",
        ariaLabel: "Workspace tree",
        emptyText: "No items",
        showSlots: false,
    },
    argTypes: {
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        nodes: { control: "object" },
        expandedIds: { control: "object" },
    },
    render: (args) => ({
        props: { ...args },
        moduleMetadata: {
            imports: [DsTree, DsTreeStart, DsTreeEnd, DsIcon, DsIconButton, DsBadge],
        },
        template: args.showSlots ? SLOT_TEMPLATE : BASE_TEMPLATE,
    }),
};

export default meta;
type Story = StoryObj<TreeStoryArgs>;

export const Default: Story = {};

export const Crud: Story = {
    args: {
        creatable: true,
        editable: true,
        deletable: true,
        expandedIds: ALL_EXPANDED,
        selectedId: "components",
    },
};

export const NodeItems: Story = {
    args: {
        showSlots: true,
        expandedIds: ALL_EXPANDED,
    },
};

export const NodeItemsCrud: Story = {
    args: {
        showSlots: true,
        creatable: true,
        editable: true,
        deletable: true,
        expandedIds: ALL_EXPANDED,
    },
};

export const SiblingDropOnly: Story = {
    args: {
        dropInside: false,
        expandedIds: ALL_EXPANDED,
    },
};

export const Selection: Story = {
    args: {
        selectedId: "patterns",
        expandedIds: ["workspace", "design"],
    },
};

export const Readonly: Story = {
    args: {
        creatable: true,
        editable: true,
        deletable: true,
        readonly: true,
        expandedIds: ALL_EXPANDED,
    },
};

export const Disabled: Story = {
    args: {
        creatable: true,
        editable: true,
        deletable: true,
        disabled: true,
        expandedIds: ALL_EXPANDED,
    },
};

export const Small: Story = {
    args: {
        size: "sm",
        creatable: true,
        editable: true,
        deletable: true,
        expandedIds: ALL_EXPANDED,
    },
};

export const Large: Story = {
    args: {
        size: "lg",
        creatable: true,
        editable: true,
        deletable: true,
        expandedIds: ALL_EXPANDED,
    },
};

export const Empty: Story = {
    render: (args) => ({
        props: { ...args, nodes: [] },
        moduleMetadata: { imports: [DsTree] },
        template: BASE_TEMPLATE,
    }),
};
