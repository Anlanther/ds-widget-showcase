import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsTabs } from "./tabs";

const meta: Meta<DsTabs> = {
    title: "Components/Tabs",
    parameters: {
        docs: {
            description: {
                component: `\`ds-tabs\` from \`@design-system/navigation\` renders a tab list from \`DsTabItem\` entries with active state, line or pill variants, icons, badges, closable tabs, and keyboard navigation.

### When to use

- Use for peer content destinations or page-level sections that switch the main content region, where selection is navigational and usually route-addressable or shell-tab state, such as shell tabs and the Apps page Directory and My apps views.

### When not to use

- Use \`ds-button-toggle-group\` for a mutually exclusive local mode or presentation choice inside one widget or toolbar.
- Use \`ds-button\` for commands and \`ds-chip-list\`, \`ds-select\`, or \`ds-input\` to filter a collection; do not use tabs for local component modes or filters.

### How to use

- Set \`tabs\`, two-way \`activeId\`, \`variant\`, \`ariaLabel\`, \`closeLabel\`, and \`stretch\`; listen to \`tabChange\` and \`tabClose\`.
- It has no projection slots.
- Leave \`size\` unset to inherit the surrounding density, or set \`sm\`, \`md\`, or \`lg\` for a local override.

### Related

- libs/design-system/navigation/docs/design-system-components-navigation.md
- docs/design-system.md`,
            },
        },
    },
    component: DsTabs,
    args: {
        tabs: [
            { id: "overview", label: "Overview", icon: "home" },
            { id: "activity", label: "Activity", icon: "activity" },
            { id: "settings", label: "Settings", icon: "settings" },
        ],
        activeId: "overview",
        variant: "line",
        ariaLabel: "Workspace sections",
        stretch: false,
    },
    argTypes: {
        variant: { control: "select", options: ["line", "pill"] },
        size: {
            control: "select",
            options: ["inherit", "sm", "md", "lg"],
            mapping: { inherit: undefined },
        },
        tabs: { control: "object" },
        activeId: {
            control: "select",
            options: ["overview", "activity", "settings"],
        },
    },
};

export default meta;
type Story = StoryObj<DsTabs>;

export const Default: Story = {};

export const Pill: Story = {
    args: { variant: "pill" },
};

export const WithBadges: Story = {
    args: {
        tabs: [
            { id: "overview", label: "Overview", icon: "home" },
            {
                id: "activity",
                label: "Activity",
                icon: "activity",
                badge: 3,
                badgeVariant: "info",
            },
            {
                id: "alerts",
                label: "Alerts",
                icon: "alert-triangle",
                badge: 2,
                badgeVariant: "danger",
            },
            { id: "archived", label: "Archived", disabled: true },
        ],
    },
};

export const Stretch: Story = {
    args: { stretch: true, variant: "pill" },
};

export const Closable: Story = {
    args: {
        tabs: [
            { id: "apps", label: "Apps", icon: "grid" },
            { id: "overview", label: "Overview", icon: "home", closable: true },
            {
                id: "projects",
                label: "Projects",
                icon: "folder",
                closable: true,
            },
            { id: "team", label: "Team", icon: "users", closable: true },
        ],
    },
};

export const Grouped: Story = {
    args: {
        activeId: "apps",
        tabs: [
            { id: "apps", label: "Apps", icon: "grid", group: "apps" },
            {
                id: "favorites",
                label: "Favorites",
                icon: "user",
                group: "personal",
            },
            {
                id: "overview",
                label: "Overview",
                icon: "home",
                closable: true,
                group: "workspaces",
            },
            {
                id: "projects",
                label: "Projects",
                icon: "folder",
                closable: true,
                group: "workspaces",
            },
            {
                id: "team",
                label: "Team",
                icon: "users",
                closable: true,
                group: "workspaces",
            },
        ],
    },
};
