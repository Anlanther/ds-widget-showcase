import { HttpClient } from "@angular/common/http";
import { Service, inject } from "@angular/core";
import type { WidgetStateSnapshot } from "@shared-state/shared-state";
import { map } from "rxjs";
import type { Observable } from "rxjs";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseSnapshot(value: unknown): WidgetStateSnapshot | undefined {
    if (!isRecord(value)) {
        return undefined;
    }
    const schemaVersion = value["schemaVersion"];
    const state = value["state"];
    if (
        typeof schemaVersion !== "number" ||
        !Number.isFinite(schemaVersion) ||
        !isRecord(state)
    ) {
        return undefined;
    }
    return { schemaVersion, state };
}

export function parseWidgetStates(
    value: unknown,
): ReadonlyMap<string, WidgetStateSnapshot> {
    const result = new Map<string, WidgetStateSnapshot>();
    if (!isRecord(value)) {
        return result;
    }
    for (const [key, rawSnapshot] of Object.entries(value)) {
        if (key.trim().length === 0) {
            continue;
        }
        const snapshot = parseSnapshot(rawSnapshot);
        if (snapshot) {
            result.set(key, snapshot);
        }
    }
    return result;
}

export function serializeWidgetStates(
    states: ReadonlyMap<string, WidgetStateSnapshot>,
): Record<string, WidgetStateSnapshot> {
    const result: Record<string, WidgetStateSnapshot> = {};
    for (const [key, snapshot] of states) {
        result[key] = snapshot;
    }
    return result;
}

@Service()
export class WidgetStatePersistence {
    private readonly http = inject(HttpClient);

    load(): Observable<ReadonlyMap<string, WidgetStateSnapshot>> {
        return this.http
            .get<unknown>("/api/me/widget-state")
            .pipe(map((payload) => parseWidgetStates(payload)));
    }

    save(states: ReadonlyMap<string, WidgetStateSnapshot>): Observable<void> {
        return this.http
            .put<unknown>("/api/me/widget-state", serializeWidgetStates(states))
            .pipe(map(() => undefined));
    }
}
