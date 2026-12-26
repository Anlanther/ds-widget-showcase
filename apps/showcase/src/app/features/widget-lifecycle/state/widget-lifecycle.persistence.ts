import { HttpClient } from "@angular/common/http";
import { Service, inject } from "@angular/core";
import { map } from "rxjs";
import type { Observable } from "rxjs";
import type { WidgetLifecycleReport } from "../models/widget-lifecycle.model";
import { parseWidgetLifecycleReport } from "./widget-lifecycle.parsers";

@Service()
export class WidgetLifecyclePersistence {
    private readonly http = inject(HttpClient);

    load(environment: string): Observable<WidgetLifecycleReport> {
        return this.http
            .get<unknown>("/api/widget-lifecycle", {
                params: { environment },
            })
            .pipe(map(parseWidgetLifecycleReport));
    }
}
