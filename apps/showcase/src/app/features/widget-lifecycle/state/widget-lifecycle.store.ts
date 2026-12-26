import { Injectable, computed, inject, signal } from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import type { WidgetLifecycleReport } from "../models/widget-lifecycle.model";
import { WidgetLifecyclePersistence } from "./widget-lifecycle.persistence";

export type WidgetLifecycleEnvironment = "preview" | "development";

@Injectable()
export class WidgetLifecycleStore {
    private readonly persistence = inject(WidgetLifecyclePersistence);
    private readonly environmentState = signal<WidgetLifecycleEnvironment>(
        "development",
        { debugName: "widgetLifecycle.environment" },
    );
    private readonly resource = rxResource({
        params: () => this.environmentState(),
        stream: ({ params }) => this.persistence.load(params),
        debugName: "widgetLifecycle.report",
    });

    readonly environment = this.environmentState.asReadonly();
    readonly report = computed<WidgetLifecycleReport | undefined>(
        () => this.resource.value(),
        { debugName: "widgetLifecycle.report.value" },
    );
    readonly widgets = computed(
        () => this.report()?.widgets ?? [],
        { debugName: "widgetLifecycle.widgets" },
    );
    readonly groups = computed(
        () => this.report()?.groups ?? {},
        { debugName: "widgetLifecycle.groups" },
    );
    readonly summary = computed(
        () => this.report()?.summary,
        { debugName: "widgetLifecycle.summary" },
    );
    readonly loading = this.resource.isLoading;
    readonly error = computed(
        () => {
            const error = this.resource.error();
            if (!error) {
                return null;
            }
            return error instanceof Error
                ? error.message
                : "The widget lifecycle report could not be loaded.";
        },
        { debugName: "widgetLifecycle.error" },
    );

    setEnvironment(environment: WidgetLifecycleEnvironment): void {
        this.environmentState.set(environment);
    }

    reload(): void {
        this.resource.reload();
    }
}
