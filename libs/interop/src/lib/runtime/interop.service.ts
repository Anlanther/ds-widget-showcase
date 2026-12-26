import { Service, computed, signal } from "@angular/core";
import type { Signal } from "@angular/core";
import { DateService } from "@date-service/date-service";
import {
    PRIVATE_APP_CHANNEL,
    resolveAppChannelKey,
} from "../channels/channel.model";
import type { AppChannelSelection } from "../channels/channel.model";
import { isInteropMessageType } from "../messages/message-type";
import type { InteropMessageType } from "../messages/message-type";
import type {
    InteropMessage,
    InteropMessageEnvelope,
    InteropMessageSender,
    InteropSubscription,
    InteropSubscriptionOptions,
} from "../messages/message.model";

export type InteropContextResolver = () => InteropMessageSender;

interface SubscriptionRecord {
    readonly id: number;
    readonly resolveSender: InteropContextResolver;
    readonly type: InteropMessageType;
    readonly handler: (message: InteropMessageEnvelope) => void;
    readonly includeSelf: boolean;
    active: boolean;
}

function sameWidgetInstance(
    first: InteropMessageSender,
    second: InteropMessageSender,
): boolean {
    return (
        first.appId === second.appId &&
        first.workspaceId === second.workspaceId &&
        first.widgetId === second.widgetId
    );
}

/**
 * Shared in-memory pub/sub bus and app channel assignment registry.
 * Routing is resolved at publish time from each app's current selection and
 * the sender and subscriber workspace IDs, so switching an app channel or
 * working in another workspace reroutes delivery immediately.
 */
@Service()
export class InteropService {
    private readonly selections = signal<
        ReadonlyMap<string, AppChannelSelection>
    >(new Map(), { debugName: "interop.selections" });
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
            debugName: "interop.selectedAppChannel",
        });
    }

    /**
     * Returns the resolved runtime channel key for an app and workspace.
     * Shared colour selections resolve app-wide; private selections resolve to
     * the workspace inside the app.
     */
    channelKeyFor(appId: string, workspaceId: string): string {
        return resolveAppChannelKey(appId, this.appChannel(appId), workspaceId);
    }

    /**
     * Backwards-compatible alias for channelKeyFor.
     */
    channelKeyForApp(appId: string, workspaceId?: string): string {
        return resolveAppChannelKey(appId, this.appChannel(appId), workspaceId);
    }

    /**
     * Broadcasts a typed message on the sender app and workspace channel.
     */
    publish<TType extends InteropMessageType>(
        sender: InteropMessageSender,
        message: InteropMessage<TType>,
    ): void {
        if (!isInteropMessageType(message.type)) {
            return;
        }
        const channelKey = this.channelKeyFor(sender.appId, sender.workspaceId);
        const envelope = {
            ...message,
            sender: { ...sender },
            sentAt: DateService.nowMillis(),
        } as InteropMessageEnvelope;

        for (const record of Array.from(this.subscriptions.values())) {
            if (!record.active || record.type !== message.type) {
                continue;
            }
            let subscriber: InteropMessageSender;
            try {
                subscriber = record.resolveSender();
            } catch {
                continue;
            }
            if (
                this.channelKeyFor(subscriber.appId, subscriber.workspaceId) !==
                    channelKey ||
                (!record.includeSelf && sameWidgetInstance(subscriber, sender))
            ) {
                continue;
            }
            try {
                record.handler(envelope);
            } catch (error: unknown) {
                console.error(
                    `[interop] Subscriber for "${message.type}" failed.`,
                    error,
                );
            }
        }
    }

    /**
     * Registers a subscription. The resolver is evaluated lazily so widget
     * components can subscribe before their input signals are populated.
     */
    subscribe<TType extends InteropMessageType>(
        resolveSender: InteropContextResolver,
        type: TType,
        handler: (message: InteropMessageEnvelope<TType>) => void,
        options: InteropSubscriptionOptions = {},
    ): InteropSubscription {
        const id = this.nextSubscriptionId++;
        const record: SubscriptionRecord = {
            id,
            resolveSender,
            type,
            handler: handler as (message: InteropMessageEnvelope) => void,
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
