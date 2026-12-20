import { Service, computed, signal } from "@angular/core";
import type { Signal } from "@angular/core";
import { DateService } from "@date-service/date-service";
import {
    PRIVATE_APP_CHANNEL,
    isWidgetMessageType,
    resolveAppChannelKey,
} from "./widget-channel.model";
import type {
    AppChannelSelection,
    WidgetMessage,
    WidgetMessageEnvelope,
    WidgetMessageSender,
    WidgetMessageSubscription,
    WidgetMessageType,
    WidgetSubscriptionOptions,
} from "./widget-channel.model";

export type WidgetChannelContextResolver = () => WidgetMessageSender;

interface SubscriptionRecord {
    readonly id: number;
    readonly resolveSender: WidgetChannelContextResolver;
    readonly type: WidgetMessageType;
    readonly handler: (message: WidgetMessageEnvelope) => void;
    readonly includeSelf: boolean;
    active: boolean;
}

function sameWidgetInstance(
    first: WidgetMessageSender,
    second: WidgetMessageSender,
): boolean {
    return (
        first.appId === second.appId &&
        first.workspaceId === second.workspaceId &&
        first.widgetId === second.widgetId
    );
}

/**
 * Shared in-memory pub/sub bus and app channel assignment registry.
 * Routing is resolved at publish time from each app's current selection, so
 * switching an app's channel reroutes existing subscriptions immediately.
 */
@Service()
export class WidgetChannelService {
    private readonly selections = signal<
        ReadonlyMap<string, AppChannelSelection>
    >(new Map(), { debugName: "widgetChannel.selections" });
    private readonly subscriptions = new Map<number, SubscriptionRecord>();
    private nextSubscriptionId = 1;

    /**
     * Sets the channel selection for one app.
     */
    setAppChannel(appId: string, selection: AppChannelSelection): void {
        this.selections.update((current) => {
            const next = new Map(current);
            if (selection.kind === "private") {
                next.delete(appId);
            } else {
                next.set(appId, selection);
            }
            return next;
        });
    }

    /**
     * Replaces all app channel selections, typically from persisted host state.
     */
    replaceAppChannels(
        selections: ReadonlyMap<string, AppChannelSelection>,
    ): void {
        const next = new Map<string, AppChannelSelection>();
        for (const [appId, selection] of selections) {
            if (selection.kind === "shared") {
                next.set(appId, selection);
            }
        }
        this.selections.set(next);
    }

    /**
     * Clears runtime selections so every app returns to its own private channel.
     */
    resetAppChannels(): void {
        this.selections.set(new Map());
    }

    /**
     * Reads the current selection for an app. Call inside a computed or effect
     * to stay reactive.
     */
    appChannel(appId: string): AppChannelSelection {
        return this.selections().get(appId) ?? PRIVATE_APP_CHANNEL;
    }

    /**
     * Returns a reactive view of an app's channel selection.
     */
    selectAppChannel(appId: Signal<string>): Signal<AppChannelSelection> {
        return computed(() => this.appChannel(appId()), {
            debugName: "widgetChannel.selectedAppChannel",
        });
    }

    /**
     * Returns the resolved runtime channel key for an app.
     */
    channelKeyForApp(appId: string): string {
        return resolveAppChannelKey(appId, this.appChannel(appId));
    }

    /**
     * Broadcasts a typed message on the sender app's current channel.
     */
    publish<TType extends WidgetMessageType>(
        sender: WidgetMessageSender,
        message: WidgetMessage<TType>,
    ): void {
        if (!isWidgetMessageType(message.type)) {
            return;
        }
        const channelKey = this.channelKeyForApp(sender.appId);
        const envelope = {
            ...message,
            sender: { ...sender },
            sentAt: DateService.nowMillis(),
        } as WidgetMessageEnvelope;

        for (const record of Array.from(this.subscriptions.values())) {
            if (!record.active || record.type !== message.type) {
                continue;
            }
            let subscriber: WidgetMessageSender;
            try {
                subscriber = record.resolveSender();
            } catch {
                continue;
            }
            if (
                this.channelKeyForApp(subscriber.appId) !== channelKey ||
                (!record.includeSelf && sameWidgetInstance(subscriber, sender))
            ) {
                continue;
            }
            try {
                record.handler(envelope);
            } catch (error: unknown) {
                console.error(
                    `[widget-channel] Subscriber for "${message.type}" failed.`,
                    error,
                );
            }
        }
    }

    /**
     * Registers a subscription. The resolver is evaluated lazily so widget
     * components can subscribe before their input signals are populated.
     */
    subscribe<TType extends WidgetMessageType>(
        resolveSender: WidgetChannelContextResolver,
        type: TType,
        handler: (message: WidgetMessageEnvelope<TType>) => void,
        options: WidgetSubscriptionOptions = {},
    ): WidgetMessageSubscription {
        const id = this.nextSubscriptionId++;
        const record: SubscriptionRecord = {
            id,
            resolveSender,
            type,
            handler: handler as (message: WidgetMessageEnvelope) => void,
            includeSelf: options.includeSelf ?? false,
            active: true,
        };
        this.subscriptions.set(id, record);

        return {
            unsubscribe: () => {
                if (!record.active) {
                    return;
                }
                record.active = false;
                this.subscriptions.delete(id);
            },
        };
    }

    /**
     * Number of active subscriptions. Useful for diagnostics and debugging.
     */
    get subscriptionCount(): number {
        return this.subscriptions.size;
    }
}
