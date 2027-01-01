import type { Provider } from "@angular/core";
import {
    ChatService,
    type ChatRequest,
    type ChatStreamEvent,
} from "@chat-service/chat-service";
import { NEVER, of, throwError } from "rxjs";
import type { Observable } from "rxjs";
import { CORE_CHAT_FIXTURE_EVENTS } from "./fixtures.mocks";
import { coreChatStreamRequest } from "./spies.mocks";

type ChatStreamLoader = (request: ChatRequest) => Observable<ChatStreamEvent>;

function createChatServiceStub(loader: ChatStreamLoader): ChatService {
    const stub = {
        requests: () => 0,
        streamReply: (request: ChatRequest) => {
            coreChatStreamRequest(request);
            return loader(request);
        },
        resetChat: () => undefined,
    };
    return stub as unknown as ChatService;
}

export const CORE_CHAT_PENDING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: ChatService,
        useValue: createChatServiceStub(() => NEVER),
    },
];

export const CORE_CHAT_PENDING_ACTION_PROVIDERS: Provider[] = [
    {
        provide: ChatService,
        useValue: createChatServiceStub(() => NEVER),
    },
];

export const CORE_CHAT_FAILING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: ChatService,
        useValue: createChatServiceStub(() =>
            throwError(() => new Error("The mock assistant stream failed.")),
        ),
    },
];

export const CORE_CHAT_FAILING_ACTION_PROVIDERS: Provider[] = [
    {
        provide: ChatService,
        useValue: createChatServiceStub(() =>
            of({
                type: "error",
                message: "The mock assistant stream failed.",
            } as const),
        ),
    },
];

export const CORE_CHAT_FIXTURE_PROVIDERS: Provider[] = [
    {
        provide: ChatService,
        useValue: createChatServiceStub(() => of(...CORE_CHAT_FIXTURE_EVENTS)),
    },
];
