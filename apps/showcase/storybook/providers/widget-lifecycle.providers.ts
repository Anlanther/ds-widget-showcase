import { computed, signal } from "@angular/core";
import type { Provider } from "@angular/core";
import { fn } from "storybook/test";
import {
    WidgetLifecycleStore,
    type WidgetLifecycleEnvironment,
} from "../../src/app/features/widget-lifecycle/state/widget-lifecycle.store";
import type { WidgetLifecycleReport } from "../../src/app/features/widget-lifecycle/models/widget-lifecycle.model";
import { createMockWidgetLifecycleReport } from "../fixtures";

export interface WidgetLifecycleStoreStubOptions {
    readonly report?: WidgetLifecycleReport;
    readonly loading?: boolean;
    readonly error?: string | null;
    readonly environment?: WidgetLifecycleEnvironment;
}

export function createWidgetLifecycleStoreStub(
    options: WidgetLifecycleStoreStubOptions = {},
): WidgetLifecycleStore {
    const environmentState = signal<WidgetLifecycleEnvironment>(
        options.environment ?? "development",
    );
    const reportState = signal<WidgetLifecycleReport | undefined>(
        options.report ?? createMockWidgetLifecycleReport(),
    );
    const loading = signal(options.loading ?? false).asReadonly();
    const error = signal<string | null>(options.error ?? null).asReadonly();
    const setEnvironment = fn((environment: WidgetLifecycleEnvironment) => {
        environmentState.set(environment);
    }).mockName("widgetLifecycleStore.setEnvironment");
    return {
        environment: environmentState.asReadonly(),
        report: reportState.asReadonly(),
        widgets: computed(() => reportState()?.widgets ?? []),
        groups: computed(() => reportState()?.groups ?? {}),
        summary: computed(() => reportState()?.summary),
        loading,
        error,
        setEnvironment,
        reload: fn().mockName("widgetLifecycleStore.reload"),
    } as unknown as WidgetLifecycleStore;
}

export function widgetLifecycleStoryProviders(
    options: WidgetLifecycleStoreStubOptions = {},
): Provider[] {
    return [
        {
            provide: WidgetLifecycleStore,
            useValue: createWidgetLifecycleStoreStub(options),
        },
    ];
}
