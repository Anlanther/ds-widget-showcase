import type { Provider } from "@angular/core";
import {
    InteropService,
    PRIVATE_APP_CHANNEL,
    type InteropMessageEnvelope,
    type InteropMessageType,
    type InteropSubscription,
} from "@interop/interop";
import { sendMessageInteropPublish } from "./spies.mocks";

interface InteropFixtureOptions {
    readonly pending?: boolean;
}

function createSendMessageInteropService(
    options: InteropFixtureOptions = {},
): InteropService {
    const stub = {
        appChannel: () => PRIVATE_APP_CHANNEL,
        subscribe: (
            resolveSender: unknown,
            type: InteropMessageType,
            handler: (message: InteropMessageEnvelope) => void,
        ): InteropSubscription => {
            void resolveSender;
            void type;
            void handler;
            return { unsubscribe: () => undefined };
        },
        publish: (sender: unknown, message: unknown) => {
            if (options.pending) {
                return;
            }
            sendMessageInteropPublish(sender, message);
        },
    };
    return stub as unknown as InteropService;
}

export const SEND_MESSAGE_FIXTURE_PROVIDERS: Provider[] = [
    {
        provide: InteropService,
        useValue: createSendMessageInteropService(),
    },
];

export const SEND_MESSAGE_PENDING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: InteropService,
        useValue: createSendMessageInteropService({ pending: true }),
    },
];

export const SEND_MESSAGE_FAILING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: InteropService,
        useValue: createSendMessageInteropService({ pending: true }),
    },
];
