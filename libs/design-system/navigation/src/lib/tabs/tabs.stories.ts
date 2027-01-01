import type { Meta, StoryObj } from "@storybook/angular-vite";
import { DsTabs } from "./tabs";

const meta: Meta<DsTabs> = {
    title: "Components/Tabs",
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
