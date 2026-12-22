import { HttpClient } from "@angular/common/http";
import { Service, inject, signal } from "@angular/core";
import {
    concat,
    concatMap,
    defer,
    from,
    ignoreElements,
    map,
    timer,
} from "rxjs";
import type { Observable } from "rxjs";
import type {
    ChatRequest,
    ChatStreamEvent,
} from "./chat-service.types";
import { buildChatStreamPlan } from "./internal/mock-chat";

/**
 * Mock streaming chat endpoint for widgets.
 * `streamReply` is the documented exception to the 1 to 3 second
 * request/response mock rule: it emits an event stream whose total duration
 * stays inside that window while deltas arrive on a short cadence.
 */
@Service()
export class ChatService {
    protected readonly http = inject(HttpClient, { optional: true });

    private readonly requestsState = signal(0);
    readonly requests = this.requestsState.asReadonly();

    streamReply(request: ChatRequest): Observable<ChatStreamEvent> {
        return defer(() => {
            this.requestsState.update((count) => count + 1);
            const plan = buildChatStreamPlan(request);
            const events$ = from(plan.events).pipe(
                concatMap((event) =>
                    timer(plan.chunkDelayMs).pipe(map(() => event)),
                ),
            );
            return concat(
                timer(plan.thinkDelayMs).pipe(ignoreElements()),
                events$,
            );
        });
    }

    resetChat(): void {
        this.requestsState.set(0);
    }
}
