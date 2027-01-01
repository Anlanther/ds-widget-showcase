import type { Provider } from "@angular/core";
import { interopFixtureProvider } from "@interop/storybook";
import type { InteropMessageType } from "@interop/interop";
import { RECEIVE_MESSAGE_FIXTURE_MESSAGES } from "./fixtures.mocks";
import {
    receiveMessageInteropPublish,
    receiveMessageInteropSubscribe,
} from "./spies.mocks";

const RECEIVE_MESSAGE_INTEROP_SPIES = {
    onSubscribe: (resolveSender: unknown, type: InteropMessageType) =>
        receiveMessageInteropSubscribe(resolveSender, type),
    onPublish: (sender: unknown, message: unknown) =>
        receiveMessageInteropPublish(sender, message),
};

export const RECEIVE_MESSAGE_FIXTURE_PROVIDERS: Provider[] = [
    interopFixtureProvider({
        messages: RECEIVE_MESSAGE_FIXTURE_MESSAGES,
        ...RECEIVE_MESSAGE_INTEROP_SPIES,
    }),
];

export const RECEIVE_MESSAGE_PENDING_CONTENT_PROVIDERS: Provider[] = [
    interopFixtureProvider({
        messages: [],
        deliver: false,
        ...RECEIVE_MESSAGE_INTEROP_SPIES,
    }),
];

export const RECEIVE_MESSAGE_FAILING_CONTENT_PROVIDERS: Provider[] = [
    interopFixtureProvider({
        messages: [],
        deliver: false,
        ...RECEIVE_MESSAGE_INTEROP_SPIES,
    }),
];
