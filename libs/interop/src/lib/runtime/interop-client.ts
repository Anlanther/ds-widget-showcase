import { DestroyRef, computed, inject } from "@angular/core";
import type { Signal } from "@angular/core";
import { InteropService } from "./interop.service";
import { INTEROP_MESSAGE_TYPES } from "../messages/message-type";
import type { InteropMessageType } from "../messages/message-type";
import type {
    InteropMessage,
    InteropMessageEnvelope,
    InteropSubscription,
    InteropSubscriptionOptions,
} from "../messages/message.model";
import type { AppChannelSelection } from "../channels/channel.model";

export interface InteropIdentity {
    readonly appId: Signal<string>;
    readonly workspaceId: Signal<string>;
    readonly widgetId: Signal<string>;
}

export interface InteropClient {
    /** Reactive view of the app's current channel selection. */
    readonly selection: Signal<AppChannelSelection>;
    publish<TType extends InteropMessageType>(
        message: InteropMessage<TType>,
    ): void;
    subscribe<TType extends InteropMessageType>(
        type: TType,
        handler: (message: InteropMessageEnvelope<TType>) => void,
        options?: InteropSubscriptionOptions,
    ): InteropSubscription;
    subscribeMany<TType extends InteropMessageType>(
        types: readonly TType[],
        handler: (message: InteropMessageEnvelope<TType>) => void,
        options?: InteropSubscriptionOptions,
    ): InteropSubscription;
    subscribeAll(
        handler: (message: InteropMessageEnvelope) => void,
        options?: InteropSubscriptionOptions,
    ): InteropSubscription;
}

function combineSubscriptions(
    subscriptions: readonly InteropSubscription[],
): InteropSubscription {
    return {
        unsubscribe: () => {
            for (const subscription of subscriptions) {
                subscription.unsubscribe();
            }
        },
    };
}

/**
 * Creates a widget-scoped pub/sub client bound to the widget's identity inputs.
 * Must be called in an injection context. All subscriptions clean up on destroy.
 */
export function injectInterop(identity: InteropIdentity): InteropClient {
    const service = inject(InteropService);
    const destroyRef = inject(DestroyRef);
    const subscriptions = new Set<InteropSubscription>();
    const track = (
        subscription: InteropSubscription,
    ): InteropSubscription => {
        subscriptions.add(subscription);
        return {
            unsubscribe: () => {
                subscriptions.delete(subscription);
                subscription.unsubscribe();
            },
        };
    };
    const resolveSender = () => ({
        appId: identity.appId(),
        workspaceId: identity.workspaceId(),
        widgetId: identity.widgetId(),
    });
    const selection = computed(() => service.appChannel(identity.appId()), {
        debugName: "interopClient.selection",
    });
    const subscribeMany = <TType extends InteropMessageType>(
        types: readonly TType[],
        handler: (message: InteropMessageEnvelope<TType>) => void,
        options?: InteropSubscriptionOptions,
    ): InteropSubscription => {
        const uniqueTypes = Array.from(new Set(types));
        return track(
            combineSubscriptions(
                uniqueTypes.map((type) =>
                    service.subscribe(
                        resolveSender,
                        type,
                        (message) => handler(message),
                        options,
                    ),
                ),
            ),
        );
    };

    destroyRef.onDestroy(() => {
        for (const subscription of subscriptions) {
            subscription.unsubscribe();
        }
        subscriptions.clear();
    });

    return {
        selection,
        publish: <TType extends InteropMessageType>(
            message: InteropMessage<TType>,
        ) => {
            service.publish(resolveSender(), message);
        },
        subscribe: <TType extends InteropMessageType>(
            type: TType,
            handler: (message: InteropMessageEnvelope<TType>) => void,
            options?: InteropSubscriptionOptions,
        ) => track(service.subscribe(resolveSender, type, handler, options)),
        subscribeMany,
        subscribeAll: (
            handler: (message: InteropMessageEnvelope) => void,
            options?: InteropSubscriptionOptions,
        ) =>
            subscribeMany(
                INTEROP_MESSAGE_TYPES,
                (message) => handler(message as InteropMessageEnvelope),
                options,
            ),
    };
}
