import { HttpClient } from "@angular/common/http";
import { DestroyRef, Service, inject } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { EMPTY, catchError } from "rxjs";
import { WidgetCatalog } from "./widget-catalog";

export type WidgetUsageEvent = "render" | "load-failure";

interface WidgetUsagePayload {
    readonly widgetType: string;
    readonly event: WidgetUsageEvent;
    readonly environment: string;
}

@Service()
export class WidgetUsageService {
    private readonly http = inject(HttpClient);
    private readonly catalog = inject(WidgetCatalog);
    private readonly destroyRef = inject(DestroyRef);

    record(widgetType: string, event: WidgetUsageEvent): void {
        const payload: WidgetUsagePayload = {
            widgetType,
            event,
            environment: this.catalog.catalogueEnvironment() ?? "development",
        };
        this.http
            .post("/api/widget-usage", payload)
            .pipe(
                takeUntilDestroyed(this.destroyRef),
                catchError(() => EMPTY),
            )
            .subscribe();
    }
}
