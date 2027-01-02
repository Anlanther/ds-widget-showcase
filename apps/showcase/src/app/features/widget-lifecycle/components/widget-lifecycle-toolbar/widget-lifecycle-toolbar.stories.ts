import type { Meta, StoryObj } from "@storybook/angular-vite";
import type { DsSelectOption } from "@design-system/forms";
import {
    lifecycleToolbarAttentionChange,
    lifecycleToolbarClearFilters,
    lifecycleToolbarDomainChange,
    lifecycleToolbarGroupChange,
    lifecycleToolbarQueryChange,
    lifecycleToolbarStatusChange,
} from "../../../../../../storybook";
import type { WidgetLifecycleAttention } from "../../models/widget-lifecycle-filters";
import type { WidgetLifecycleStatus } from "../../models/widget-lifecycle.model";
import { WidgetLifecycleToolbar } from "./widget-lifecycle-toolbar";

interface ToolbarStoryArgs {
    query: string;
    domainId: string;
    groupId: string;
    status: WidgetLifecycleStatus | "all";
    attention: WidgetLifecycleAttention;
    domainOptions: readonly DsSelectOption[];
    groupOptions: readonly DsSelectOption[];
    hasFilters: boolean;
}

const meta: Meta<ToolbarStoryArgs> = {
    title: "Showcase/Widget Lifecycle/Toolbar",
    component: WidgetLifecycleToolbar,
    parameters: {
        docs: {
            description: {
                component: `\`app-widget-lifecycle-toolbar\` provides query, domain, capability group, lifecycle status, and attention filters for the widget lifecycle inventory.

### When to use

- Use above the lifecycle inventory to filter widgets.

### When not to use

- Use \`app-apps-directory\` filters for app catalog search instead.

### How to use

- Set required \`query\`, \`domainId\`, \`groupId\`, \`status\`, \`attention\`, \`domainOptions\`, and \`groupOptions\`, plus optional \`hasFilters\`; listen to the change outputs and \`clearFilters\`.

### Related

- configuration/docs/widget-lifecycle.md
- apps/showcase/src/app/features/widget-lifecycle/components/widget-lifecycle-toolbar/widget-lifecycle-toolbar.ts`,
            },
        },
    },
    args: {
        query: "",
        domainId: "all",
        groupId: "all",
        status: "all",
        attention: "all",
        domainOptions: [
            { value: "all", label: "All domains" },
            { value: "core", label: "core" },
        ],
        groupOptions: [
            { value: "all", label: "All capability groups" },
            { value: "data-display", label: "Data Display" },
        ],
        hasFilters: false,
    },
    render: (args) => ({
        props: {
            ...args,
            onQueryChange: lifecycleToolbarQueryChange,
            onDomainChange: lifecycleToolbarDomainChange,
            onGroupChange: lifecycleToolbarGroupChange,
            onStatusChange: lifecycleToolbarStatusChange,
            onAttentionChange: lifecycleToolbarAttentionChange,
            onClearFilters: lifecycleToolbarClearFilters,
        },
        template: `
            <app-widget-lifecycle-toolbar
                [query]="query"
                [domainId]="domainId"
                [groupId]="groupId"
                [status]="status"
                [attention]="attention"
                [domainOptions]="domainOptions"
                [groupOptions]="groupOptions"
                [hasFilters]="hasFilters"
                (queryChange)="onQueryChange($event)"
                (domainChange)="onDomainChange($event)"
                (groupChange)="onGroupChange($event)"
                (statusChange)="onStatusChange($event)"
                (attentionChange)="onAttentionChange($event)"
                (clearFilters)="onClearFilters()"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<ToolbarStoryArgs>;

export const Default: Story = {};

export const WithFilters: Story = {
    args: {
        query: "grid",
        domainId: "core",
        groupId: "data-display",
        status: "active",
        attention: "saved",
        hasFilters: true,
    },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
