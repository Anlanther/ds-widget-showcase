import type { DsCardIconTone } from "@design-system/ui";
import type {
    AppCardItem,
    AppWorkspaceDefinition,
} from "../../src/app/features/apps/models/app-card.model";
import type { AppCategoryRegistry } from "../../src/app/features/apps/models/app-category.model";
import type {
    AppEditorValue,
    CatalogApp,
    CatalogWorkspace,
    WorkspaceLayoutMode,
} from "../../src/app/features/apps/models/catalog-app.model";

const FIXTURE_CREATED_AT = "2026-01-02T09:00:00.000Z";
const FIXTURE_UPDATED_AT = "2026-01-05T12:30:00.000Z";

export function createMockAppCategoryRegistry(): AppCategoryRegistry {
    return {
        schemaVersion: 1,
        defaultCategory: "General",
        categories: [
            { id: "analytics", label: "Analytics", accentTone: "cyan" },
            { id: "workflow", label: "Workflow", accentTone: "amber" },
            { id: "general", label: "General", accentTone: "neutral" },
        ],
    };
}

export function createMockAppWorkspaceDefinition(
    overrides: Partial<AppWorkspaceDefinition> = {},
): AppWorkspaceDefinition {
    return {
        key: "typical-dashboard",
        label: "Typical Dashboard",
        icon: "grid",
        description: "Combine filters, data grids, and charts.",
        layoutMode: "fit",
        widgetTypes: ["core-filter", "core-grid", "core-chart"],
        ...overrides,
    };
}

export function createMockCatalogWorkspace(
    overrides: Partial<CatalogWorkspace> = {},
): CatalogWorkspace {
    const layoutMode: WorkspaceLayoutMode = "fit";
    return {
        key: "typical-dashboard",
        label: "Typical Dashboard",
        icon: "grid",
        description: "Combine filters, data grids, and charts.",
        layoutMode,
        widgetTypes: ["core-filter", "core-grid", "core-chart"],
        createdAt: FIXTURE_CREATED_AT,
        updatedAt: FIXTURE_UPDATED_AT,
        ...overrides,
    };
}

export function createMockCatalogApp(
    overrides: Partial<CatalogApp> = {},
): CatalogApp {
    return {
        id: "core-dashboard",
        slug: "core-dashboard",
        name: "Core Dashboard",
        description:
            "Showcase widget interactions, dashboard layouts, and AI demo workspaces.",
        category: "Analytics",
        tags: ["core", "showcase", "dashboard"],
        icon: "grid",
        iconTone: "primary" satisfies DsCardIconTone,
        workspaces: [createMockCatalogWorkspace()],
        createdAt: FIXTURE_CREATED_AT,
        updatedAt: FIXTURE_UPDATED_AT,
        ...overrides,
    };
}

export function createMockAppCardItem(
    overrides: Partial<AppCardItem> = {},
): AppCardItem {
    const { workspaces, ...catalogOverrides } = overrides;
    const app = createMockCatalogApp(catalogOverrides);
    return {
        id: app.id,
        name: app.name,
        slug: app.slug,
        description: app.description,
        category: app.category,
        tags: app.tags,
        icon: app.icon,
        iconTone: app.iconTone,
        workspaces: workspaces ?? [createMockAppWorkspaceDefinition()],
        ...overrides,
    };
}

export function createMockAppEditorValue(
    overrides: Partial<AppEditorValue> = {},
): AppEditorValue {
    return {
        name: "Core Dashboard",
        description:
            "Showcase widget interactions, dashboard layouts, and AI demo workspaces.",
        category: "Analytics",
        tags: ["core", "showcase", "dashboard"],
        icon: "grid",
        iconTone: "primary",
        ...overrides,
    };
}
