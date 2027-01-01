import type { Provider } from "@angular/core";
import { PRIVATE_APP_CHANNEL } from "../src/lib/channels/channel.model";
import type { InteropMessageType } from "../src/lib/messages/message-type";
import type {
    InteropMessageEnvelope,
    InteropSubscription,
} from "../src/lib/messages/message.model";
import { InteropService } from "../src/lib/runtime/interop.service";

export interface InteropFixtureServiceOptions {
    readonly messages?: readonly InteropMessageEnvelope[];
    readonly deliver?: boolean;
    readonly pending?: boolean;
    readonly onSubscribe?: (
        resolveSender: unknown,
        type: InteropMessageType,
    ) => void;
    readonly onPublish?: (sender: unknown, message: unknown) => void;
}

export function createInteropFixtureService(
    options: InteropFixtureServiceOptions = {},
): InteropService {
    const messages = options.messages ?? [];
    const deliver = options.deliver ?? true;
    const pending = options.pending ?? false;
    const deliveredTypes = new Set<InteropMessageType>();
    const stub = {
        appChannel: () => PRIVATE_APP_CHANNEL,
        subscribe: (
            resolveSender: unknown,
            type: InteropMessageType,
            handler: (message: InteropMessageEnvelope) => void,
        ): InteropSubscription => {
            options.onSubscribe?.(resolveSender, type);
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
            if (pending) {
                return;
            }
            options.onPublish?.(sender, message);
        },
    };
    return stub as unknown as InteropService;
}

export function interopFixtureProvider(
    options: InteropFixtureServiceOptions = {},
): Provider {
    return {
        provide: InteropService,
        useValue: createInteropFixtureService(options),
    };
}
