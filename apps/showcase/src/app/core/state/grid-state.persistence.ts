import { HttpClient } from "@angular/common/http";
import { Service, inject } from "@angular/core";
import type { GridStateSnapshot } from "@shared-state/shared-state";
import { map } from "rxjs";
import type { Observable } from "rxjs";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseSnapshot(value: unknown): GridStateSnapshot | undefined {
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

export function parseGridStates(
    value: unknown,
): ReadonlyMap<string, GridStateSnapshot> {
    const result = new Map<string, GridStateSnapshot>();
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

export function serializeGridStates(
    states: ReadonlyMap<string, GridStateSnapshot>,
): Record<string, GridStateSnapshot> {
    const result: Record<string, GridStateSnapshot> = {};
    for (const [key, snapshot] of states) {
        result[key] = snapshot;
    }
    return result;
}

@Service()
export class GridStatePersistence {
    private readonly http = inject(HttpClient);

    load(): Observable<ReadonlyMap<string, GridStateSnapshot>> {
        return this.http
            .get<unknown>("/api/me/grid-state")
            .pipe(map((payload) => parseGridStates(payload)));
    }

    save(states: ReadonlyMap<string, GridStateSnapshot>): Observable<void> {
        return this.http
            .put<unknown>("/api/me/grid-state", serializeGridStates(states))
            .pipe(map(() => undefined));
    }
}
