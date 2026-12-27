import { HttpClient } from "@angular/common/http";
import { Service, inject } from "@angular/core";
import { map } from "rxjs";
import type { Observable } from "rxjs";
import {
    parseWidgetCollapse,
    serializeWidgetCollapse,
} from "./widget-collapse.model";

@Service()
export class WidgetCollapsePersistence {
    private readonly http = inject(HttpClient);

    load(): Observable<ReadonlyMap<string, boolean>> {
        return this.http
            .get<unknown>("/api/me/widget-collapse")
            .pipe(map((payload) => parseWidgetCollapse(payload)));
    }

    save(collapsed: ReadonlyMap<string, boolean>): Observable<void> {
        return this.http
            .put<unknown>(
                "/api/me/widget-collapse",
                serializeWidgetCollapse(collapsed),
            )
            .pipe(map(() => undefined));
    }
}
