import { Injectable, computed, inject } from "@angular/core";
import {
    PersistedWidgetState,
    WidgetStateService,
} from "@shared-state/shared-state";
import { interopMessageText } from "@interop/interop";
import type {
    InteropMessageEnvelope,
    InteropMessageType,
} from "@interop/interop";
import {
    RECEIVE_MESSAGE_DEFAULT_STATE,
    RECEIVE_MESSAGE_HISTORY_LIMIT,
    RECEIVE_MESSAGE_STATE_SCHEMA_VERSION,
} from "../constants/receive-message.constants";
import type {
    ReceivedWidgetMessage,
    ReceiveMessageState,
} from "../models/receive-message.model";
import {
    nextReceiveMessageId,
    parseReceiveMessageState,
} from "./receive-message-state";

@Injectable()
export class ReceiveMessageStore {
    private readonly widgetState = inject(WidgetStateService);
    private persistedStateKey: (() => string) | undefined;

    private readonly persisted = new PersistedWidgetState<ReceiveMessageState>({
        service: this.widgetState,
        key: () => this.currentKey(),
        schemaVersion: RECEIVE_MESSAGE_STATE_SCHEMA_VERSION,
        parse: parseReceiveMessageState,
        fallback: () => RECEIVE_MESSAGE_DEFAULT_STATE,
        debugName: "receiveMessageStore.persisted",
    });

    readonly selectedTypes = computed(
        () => this.persisted.state().subscribedTypes,
        { debugName: "receiveMessage.selectedTypes" },
    );
    readonly messages = computed(() => this.persisted.state().messages, {
        debugName: "receiveMessage.messages",
    });

    bindKey(key: () => string): void {
        this.persistedStateKey = key;
    }

    setSelectedTypes(types: readonly InteropMessageType[]): void {
        this.persisted.update((state) => ({
            ...state,
            subscribedTypes: [...types],
        }));
    }

    receive(message: InteropMessageEnvelope): void {
        const current = this.persisted.state();
        const entry: ReceivedWidgetMessage = {
            id: nextReceiveMessageId(current.messages),
            type: message.type,
            text: interopMessageText(message),
            sender: { ...message.sender },
            sentAt: message.sentAt,
        };
        this.persisted.update((state) => ({
            ...state,
            messages: [entry, ...state.messages].slice(
                0,
                RECEIVE_MESSAGE_HISTORY_LIMIT,
            ),
        }));
    }

    clear(): void {
        this.persisted.update((state) => ({ ...state, messages: [] }));
    }

    private currentKey(): string {
        if (!this.persistedStateKey) {
            throw new Error(
                "ReceiveMessageStore.bindKey() must be called before reading persisted state.",
            );
        }
        return this.persistedStateKey();
    }
}
