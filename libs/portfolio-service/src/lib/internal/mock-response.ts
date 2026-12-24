import { map, timer } from "rxjs";
import type { Observable } from "rxjs";

const MIN_MOCK_DELAY_MS = 1000;
const MAX_MOCK_DELAY_MS = 3000;

function randomMockDelayMs(): number {
    return Math.floor(
        Math.random() * (MAX_MOCK_DELAY_MS - MIN_MOCK_DELAY_MS + 1) +
            MIN_MOCK_DELAY_MS,
    );
}

export function mockResponse<T>(factory: () => T): Observable<T> {
    return timer(randomMockDelayMs()).pipe(map(() => factory()));
}
