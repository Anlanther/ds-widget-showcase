import type { Meta, StoryObj } from "@storybook/angular-vite";
import {
    createMockWidgetLifecycleEntry,
    createMockWidgetLifecycleGroup,
    lifecycleInventoryWidgetSelected,
} from "../../../../../../storybook";
import type {
    WidgetLifecycleEntry,
    WidgetLifecycleGroup,
} from "../../models/widget-lifecycle.model";
import { WidgetLifecycleInventory } from "./widget-lifecycle-inventory";

interface InventoryStoryArgs {
    loading: boolean;
    hasWidgets: boolean;
    filteredWidgets: readonly WidgetLifecycleEntry[];
    selectedWidgetType: string | null;
    groups: Readonly<Record<string, readonly WidgetLifecycleGroup[]>>;
}

const meta: Meta<InventoryStoryArgs> = {
    title: "Showcase/Widget Lifecycle/Inventory",
    component: WidgetLifecycleInventory,
    parameters: {
        docs: {
            description: {
                component: `\`app-widget-lifecycle-inventory\` lists lifecycle widgets with status badges, capability group, and usage summary for selection.

### When to use

- Use as the list panel in the lifecycle page.

### When not to use

- Use \`ds-list\` for unrelated navigation or content rows.

### How to use

- Set required \`filteredWidgets\` and \`groups\`, optional \`loading\`, \`hasWidgets\`, and \`selectedWidgetType\`; listen to \`widgetSelected\`.

### Related

- configuration/docs/widget-lifecycle.md
- apps/showcase/src/app/features/widget-lifecycle/components/widget-lifecycle-inventory/widget-lifecycle-inventory.ts`,
            },
        },
    },
    args: {
        loading: false,
        hasWidgets: true,
        filteredWidgets: [
            createMockWidgetLifecycleEntry(),
            createMockWidgetLifecycleEntry({
                widgetType: "core-chart",
                name: "Core Chart",
                description: "Highcharts dashboard chart.",
                lifecycle: {
                    status: "experimental",
                    since: "2026-01-01",
                    reviewBy: "2027-12-31",
                    disposition: null,
                    notes: null,
                },
            }),
        ],
        selectedWidgetType: "core-grid",
        groups: {
            core: [createMockWidgetLifecycleGroup()],
        },
    },
    render: (args) => ({
        props: {
            ...args,
            onWidgetSelected: lifecycleInventoryWidgetSelected,
        },
        template: `
            <app-widget-lifecycle-inventory
                [loading]="loading"
                [hasWidgets]="hasWidgets"
                [filteredWidgets]="filteredWidgets"
                [selectedWidgetType]="selectedWidgetType"
                [groups]="groups"
                (widgetSelected)="onWidgetSelected($event)"
            />
        `,
    }),
};

export default meta;
type Story = StoryObj<InventoryStoryArgs>;

export const Default: Story = {};

export const Loading: Story = {
    args: { loading: true, hasWidgets: false, filteredWidgets: [] },
};

export const Empty: Story = {
    args: { hasWidgets: false, filteredWidgets: [] },
};

export const MobileViewport: Story = {
    parameters: {
        viewport: { defaultViewport: "mobilePortrait" },
    },
};
