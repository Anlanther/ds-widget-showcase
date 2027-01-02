import type { DsCardIconTone } from "@design-system/ui";
import type { AppChannelSelection } from "@interop/interop";
import type { WidgetMetadata } from "@shared-state/shared-state";
import type {
    WidgetCatalogData,
    WidgetCatalogEntry,
} from "../../src/app/core/federation/widget-catalog.model";
import type {
    TabConfig,
    WidgetInstanceMetadata,
    WidgetLayout,
    WorkspaceConfig,
    WorkspaceWidget,
} from "../../src/app/features/workbench/models/workbench.model";
import type { WorkspaceWidgetView } from "../../src/app/features/workbench/components/workspace-grid/workspace-grid.model";
import type { WidgetDialogInstance } from "../../src/app/features/workbench/state/widget-dialog/widget-dialog.model";

export function createMockWidgetMetadata(
    overrides: Partial<WidgetMetadata> = {},
): WidgetMetadata {
    return {
        type: "core-grid",
        name: "Core Grid",
        description: "Editable data grid backed by the demo order service.",
        category: "Data display",
        tags: ["grid", "orders"],
        icon: "table",
        iconTone: "primary" satisfies DsCardIconTone,
        defaultCols: 4,
        defaultRows: 3,
        publishes: ["grid.orderSelected"],
        subscribes: ["filter.termChanged"],
        ...overrides,
    };
}

export function createMockWidgetCatalogEntry(
    overrides: Partial<WidgetCatalogEntry> = {},
): WidgetCatalogEntry {
    return {
        container: "core-grid",
        metadata: createMockWidgetMetadata(),
        projectId: "showcase-examples",
        releaseId: "core-grid-1.0.0",
        version: "1.0.0",
        domainId: "core",
        widgetGroupId: "data-display",
        widgetGroupName: "Data Display",
        ...overrides,
    };
}

export function createMockWidgetCatalogData(
    entries: readonly WidgetCatalogEntry[] = [
        createMockWidgetCatalogEntry(),
        createMockWidgetCatalogEntry({
            container: "core-chart",
            metadata: createMockWidgetMetadata({
                type: "core-chart",
                name: "Core Chart",
                description: "Highcharts dashboard chart.",
                category: "Data display",
                icon: "chart",
            }),
        }),
    ],
): WidgetCatalogData {
    return {
        entries,
        failures: [],
        catalogueRevision: 3,
        environment: "development",
    };
}

export function createMockWidgetLayout(
    overrides: Partial<WidgetLayout> = {},
): WidgetLayout {
    return {
        x: 0,
        y: 0,
        cols: 4,
        rows: 3,
        ...overrides,
    };
}

export function createMockWidgetInstanceMetadata(
    overrides: Partial<WidgetInstanceMetadata> = {},
): WidgetInstanceMetadata {
    return {
        uuid: "widget-instance-1",
        name: "Core Grid",
        description: "Editable data grid backed by the demo order service.",
        tags: ["grid", "orders"],
        ...overrides,
    };
}

export function createMockWorkspaceWidget(
    overrides: Partial<WorkspaceWidget> = {},
): WorkspaceWidget {
    return {
        type: "core-grid",
        metadata: createMockWidgetInstanceMetadata(),
        icon: "table",
        iconTone: "primary",
        layout: createMockWidgetLayout(),
        ...overrides,
    };
}

export function createMockWorkspaceConfig(
    overrides: Partial<WorkspaceConfig> = {},
): WorkspaceConfig {
    return {
        id: "workspace-typical-dashboard",
        key: "typical-dashboard",
        label: "Typical Dashboard",
        icon: "grid",
        description: "Combine filters, data grids, and charts.",
        layoutMode: "fit",
        widgetTypes: ["core-filter", "core-grid", "core-chart"],
        widgets: [
            {
                uuid: "widget-instance-1",
                type: "core-grid",
            },
        ],
        ...overrides,
    };
}

export function createMockTabConfig(
    overrides: Partial<TabConfig> = {},
): TabConfig {
    return {
        id: "tab-core-dashboard",
        label: "Core Dashboard",
        icon: "grid",
        workspaces: [createMockWorkspaceConfig()],
        ...overrides,
    };
}

export function createMockWorkspaceWidgetView(
    overrides: Partial<WorkspaceWidgetView> = {},
): WorkspaceWidgetView {
    return {
        widget: createMockWorkspaceWidget(),
        locked: false,
        readOnly: false,
        collapsed: false,
        ...overrides,
    };
}

export function createMockWidgetDialogInstance(
    overrides: Partial<WidgetDialogInstance> = {},
): WidgetDialogInstance {
    const widget = createMockWorkspaceWidget();
    return {
        id: "dialog:widget-instance-1",
        widgetId: "dialog:widget-instance-1",
        appId: "tab-core-dashboard",
        workspaceId: "workspace-typical-dashboard",
        widgetType: "core-grid",
        title: "Core Grid",
        widget,
        dialog: { context: { orderId: "ORD-1001" } },
        width: 760,
        height: 560,
        maximized: false,
        movable: true,
        confirmClose: false,
        readOnly: false,
        ...overrides,
    };
}

export function createMockPrivateChannel(): AppChannelSelection {
    return { kind: "private" };
}

export function createMockSharedChannel(
    color: "red" | "amber" | "green" | "blue" | "violet" = "blue",
): AppChannelSelection {
    return { kind: "shared", color };
}
