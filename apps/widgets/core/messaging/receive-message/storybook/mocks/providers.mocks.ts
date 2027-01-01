import type { Provider } from "@angular/core";
import {
    InteropService,
    PRIVATE_APP_CHANNEL,
    type InteropMessageEnvelope,
    type InteropMessageType,
    type InteropSubscription,
} from "@interop/interop";
import { RECEIVE_MESSAGE_FIXTURE_MESSAGES } from "./fixtures.mocks";
import {
    receiveMessageInteropPublish,
    receiveMessageInteropSubscribe,
} from "./spies.mocks";

interface InteropFixtureOptions {
    readonly messages?: readonly InteropMessageEnvelope[];
    readonly deliver?: boolean;
}

function createReceiveMessageInteropService(
    options: InteropFixtureOptions = {},
): InteropService {
    const messages = options.messages ?? RECEIVE_MESSAGE_FIXTURE_MESSAGES;
    const deliver = options.deliver ?? true;
    const deliveredTypes = new Set<InteropMessageType>();
    const stub = {
        appChannel: () => PRIVATE_APP_CHANNEL,
        subscribe: (
            resolveSender: unknown,
            type: InteropMessageType,
            handler: (message: InteropMessageEnvelope) => void,
        ): InteropSubscription => {
            receiveMessageInteropSubscribe(resolveSender, type);
            let active = true;
            const envelope = messages.find((item) => item.type === type);
            if (deliver && envelope && !deliveredTypes.has(type)) {
                queueMicrotask(() => {
                    if (active) {
                        deliveredTypes.add(type);
                        handler(envelope);
                    }
                });
            }
            return {
                unsubscribe: () => {
                    active = false;
                },
            };
        },
        publish: (sender: unknown, message: unknown) => {
            receiveMessageInteropPublish(sender, message);
        },
    };
    return stub as unknown as InteropService;
}

export const RECEIVE_MESSAGE_FIXTURE_PROVIDERS: Provider[] = [
    {
        provide: InteropService,
        useValue: createReceiveMessageInteropService(),
    },
];

export const RECEIVE_MESSAGE_PENDING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: InteropService,
        useValue: createReceiveMessageInteropService({
            messages: [],
            deliver: false,
        }),
    },
];

export const RECEIVE_MESSAGE_FAILING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: InteropService,
        useValue: createReceiveMessageInteropService({
            messages: [],
            deliver: false,
        }),
    },
];
