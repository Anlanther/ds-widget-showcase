import type {
    WidgetCapabilitySummary,
    WidgetLifecycleEntry,
    WidgetLifecycleGroup,
    WidgetLifecycleReport,
    WidgetLifecycleState,
    WidgetLifecycleSummary,
    WidgetOwnershipSummary,
    WidgetReleaseSummary,
    WidgetSavedUsage,
    WidgetUsageSummary,
} from "../../src/app/features/widget-lifecycle/models/widget-lifecycle.model";
import type { ConsolidationCandidate } from "../../src/app/features/widget-lifecycle/models/widget-lifecycle-analysis";

export function createMockLifecycleState(
    overrides: Partial<WidgetLifecycleState> = {},
): WidgetLifecycleState {
    return {
        status: "active",
        since: "2026-01-01",
        reviewBy: "2027-12-31",
        disposition: null,
        notes: "Reviewed during onboarding.",
        ...overrides,
    };
}

export function createMockOwnershipSummary(
    overrides: Partial<WidgetOwnershipSummary> = {},
): WidgetOwnershipSummary {
    return {
        maintainers: ["core-team"],
        reviewers: ["design-system"],
        supportedEnvironments: ["development", "preview"],
        supportRunbook: "configuration/docs/widget-onboarding.md",
        ...overrides,
    };
}

export function createMockReleaseSummary(
    overrides: Partial<WidgetReleaseSummary> = {},
): WidgetReleaseSummary {
    return {
        releaseId: "core-grid-1.0.0",
        version: "1.0.0",
        available: true,
        disabled: false,
        disabledReason: null,
        ...overrides,
    };
}

export function createMockSavedUsage(
    overrides: Partial<WidgetSavedUsage> = {},
): WidgetSavedUsage {
    return {
        placements: 2,
        users: 3,
        ...overrides,
    };
}

export function createMockUsageSummary(
    overrides: Partial<WidgetUsageSummary> = {},
): WidgetUsageSummary {
    return {
        renders: 42,
        activeUsers: 5,
        loadFailures: 0,
        lastUsedAt: "2026-01-05T12:30:00.000Z",
        ...overrides,
    };
}

export function createMockCapabilitySummary(
    overrides: Partial<WidgetCapabilitySummary> = {},
): WidgetCapabilitySummary {
    return {
        publishes: ["grid.orderSelected"],
        subscribes: ["filter.termChanged"],
        stateSchemaVersion: 1,
        ...overrides,
    };
}

export function createMockWidgetLifecycleEntry(
    overrides: Partial<WidgetLifecycleEntry> = {},
): WidgetLifecycleEntry {
    return {
        widgetType: "core-grid",
        name: "Core Grid",
        description: "Editable data grid backed by the demo order service.",
        category: "Data display",
        tags: ["grid", "orders"],
        capabilities: createMockCapabilitySummary(),
        projectId: "showcase-examples",
        domainId: "core",
        widgetGroupId: "data-display",
        directory: "apps/widgets/core/data-display/core-grid",
        lifecycle: createMockLifecycleState(),
        ownership: createMockOwnershipSummary(),
        release: createMockReleaseSummary(),
        saved: createMockSavedUsage(),
        usage: createMockUsageSummary(),
        retirementBlockers: [],
        ...overrides,
    };
}

export function createMockWidgetLifecycleSummary(
    overrides: Partial<WidgetLifecycleSummary> = {},
): WidgetLifecycleSummary {
    return {
        total: 2,
        active: 1,
        experimental: 1,
        deprecated: 0,
        retired: 0,
        available: 2,
        unreleased: 0,
        withUsage: 2,
        savedPlacements: 3,
        ...overrides,
    };
}

export function createMockWidgetLifecycleGroup(
    overrides: Partial<WidgetLifecycleGroup> = {},
): WidgetLifecycleGroup {
    return {
        id: "data-display",
        name: "Data Display",
        description: "Grids, charts, and document viewers.",
        ...overrides,
    };
}

export function createMockWidgetLifecycleReport(
    overrides: Partial<WidgetLifecycleReport> = {},
): WidgetLifecycleReport {
    const widgets = [
        createMockWidgetLifecycleEntry(),
        createMockWidgetLifecycleEntry({
            widgetType: "core-chart",
            name: "Core Chart",
            description: "Highcharts dashboard chart.",
            category: "Data display",
            tags: ["chart", "dashboard"],
            capabilities: createMockCapabilitySummary({
                publishes: [],
                subscribes: ["filter.termChanged"],
            }),
            lifecycle: createMockLifecycleState({ status: "experimental" }),
        }),
    ];
    return {
        schemaVersion: 1,
        generatedAt: "2026-01-05T12:30:00.000Z",
        environment: "development",
        groups: { core: [createMockWidgetLifecycleGroup()] },
        summary: createMockWidgetLifecycleSummary(),
        widgets,
        ...overrides,
    };
}

export function createMockConsolidationCandidate(
    overrides: Partial<ConsolidationCandidate> = {},
): ConsolidationCandidate {
    return {
        widget: createMockWidgetLifecycleEntry({
            widgetType: "core-chart",
            name: "Core Chart",
        }),
        score: 4,
        reasons: ["same capability group", "1 shared tag"],
        ...overrides,
    };
}
