import type { Provider } from "@angular/core";
import {
    InteropService,
    PRIVATE_APP_CHANNEL,
    type InteropMessageEnvelope,
    type InteropMessageType,
    type InteropSubscription,
} from "@interop/interop";
import { MESSAGE_LOGGER_FIXTURE_MESSAGES } from "./fixtures.mocks";
import {
    messageLoggerInteropPublish,
    messageLoggerInteropSubscribe,
} from "./spies.mocks";

interface InteropFixtureOptions {
    readonly messages?: readonly InteropMessageEnvelope[];
    readonly deliver?: boolean;
}

function createMessageLoggerInteropService(
    options: InteropFixtureOptions = {},
): InteropService {
    const messages = options.messages ?? MESSAGE_LOGGER_FIXTURE_MESSAGES;
    const deliver = options.deliver ?? true;
    const deliveredTypes = new Set<InteropMessageType>();
    const stub = {
        appChannel: () => PRIVATE_APP_CHANNEL,
        subscribe: (
            resolveSender: unknown,
            type: InteropMessageType,
            handler: (message: InteropMessageEnvelope) => void,
        ): InteropSubscription => {
            messageLoggerInteropSubscribe(resolveSender, type);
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
            messageLoggerInteropPublish(sender, message);
        },
    };
    return stub as unknown as InteropService;
}

export const MESSAGE_LOGGER_FIXTURE_PROVIDERS: Provider[] = [
    {
        provide: InteropService,
        useValue: createMessageLoggerInteropService(),
    },
];

export const MESSAGE_LOGGER_PENDING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: InteropService,
        useValue: createMessageLoggerInteropService({
            messages: [],
            deliver: false,
        }),
    },
];

export const MESSAGE_LOGGER_FAILING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: InteropService,
        useValue: createMessageLoggerInteropService({
            messages: [],
            deliver: false,
        }),
    },
];
