import { map, timer } from "rxjs";
import type { Observable } from "rxjs";

const DEFAULT_MOCK_DELAY_MS = 120;

export function mockResponse<T>(factory: () => T): Observable<T> {
    return timer(DEFAULT_MOCK_DELAY_MS).pipe(map(() => factory()));
}
