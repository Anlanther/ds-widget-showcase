import { DestroyRef, computed, inject } from "@angular/core";
import type { Signal } from "@angular/core";
import { WidgetChannelService } from "./widget-channel.service";
import { WIDGET_MESSAGE_TYPES } from "./widget-channel.model";
import type {
    AppChannelSelection,
    WidgetMessage,
    WidgetMessageEnvelope,
    WidgetMessageSubscription,
    WidgetMessageType,
    WidgetSubscriptionOptions,
} from "./widget-channel.model";

export interface WidgetChannelIdentity {
    readonly appId: Signal<string>;
    readonly workspaceId: Signal<string>;
    readonly widgetId: Signal<string>;
}

export interface WidgetChannelClient {
    /** Reactive view of the app's current channel selection. */
    readonly selection: Signal<AppChannelSelection>;
    publish<TType extends WidgetMessageType>(
        message: WidgetMessage<TType>,
    ): void;
    subscribe<TType extends WidgetMessageType>(
        type: TType,
        handler: (message: WidgetMessageEnvelope<TType>) => void,
        options?: WidgetSubscriptionOptions,
    ): WidgetMessageSubscription;
    subscribeAll(
        handler: (message: WidgetMessageEnvelope) => void,
        options?: WidgetSubscriptionOptions,
    ): WidgetMessageSubscription;
}

/**
 * Creates a widget-scoped pub/sub client bound to the widget's identity inputs.
 * Must be called in an injection context. All subscriptions clean up on destroy.
 */
export function injectWidgetChannel(
    identity: WidgetChannelIdentity,
): WidgetChannelClient {
    const service = inject(WidgetChannelService);
    const destroyRef = inject(DestroyRef);
    const subscriptions = new Set<WidgetMessageSubscription>();
    const track = (
        subscription: WidgetMessageSubscription,
    ): WidgetMessageSubscription => {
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
        debugName: "widgetChannelClient.selection",
    });

    destroyRef.onDestroy(() => {
        for (const subscription of subscriptions) {
            subscription.unsubscribe();
        }
        subscriptions.clear();
    });

    return {
        selection,
        publish: <TType extends WidgetMessageType>(
            message: WidgetMessage<TType>,
        ) => {
            service.publish(resolveSender(), message);
        },
        subscribe: <TType extends WidgetMessageType>(
            type: TType,
            handler: (message: WidgetMessageEnvelope<TType>) => void,
            options?: WidgetSubscriptionOptions,
        ) => track(service.subscribe(resolveSender, type, handler, options)),
        subscribeAll: (
            handler: (message: WidgetMessageEnvelope) => void,
            options?: WidgetSubscriptionOptions,
        ) => {
            const all: WidgetMessageSubscription[] = [];
            for (const type of WIDGET_MESSAGE_TYPES) {
                all.push(
                    service.subscribe(
                        resolveSender,
                        type,
                        (message) => handler(message),
                        options,
                    ),
                );
            }
            const composite: WidgetMessageSubscription = {
                unsubscribe: () => {
                    for (const subscription of all) {
                        subscription.unsubscribe();
                    }
                },
            };
            return track(composite);
        },
    };
}
