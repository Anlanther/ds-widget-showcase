import type { Provider } from "@angular/core";
import { interopFixtureProvider } from "@interop/storybook";
import type { InteropMessageType } from "@interop/interop";
import { MESSAGE_LOGGER_FIXTURE_MESSAGES } from "./fixtures.mocks";
import {
    messageLoggerInteropPublish,
    messageLoggerInteropSubscribe,
} from "./spies.mocks";

const MESSAGE_LOGGER_INTEROP_SPIES = {
    onSubscribe: (resolveSender: unknown, type: InteropMessageType) =>
        messageLoggerInteropSubscribe(resolveSender, type),
    onPublish: (sender: unknown, message: unknown) =>
        messageLoggerInteropPublish(sender, message),
};

export const MESSAGE_LOGGER_FIXTURE_PROVIDERS: Provider[] = [
    interopFixtureProvider({
        messages: MESSAGE_LOGGER_FIXTURE_MESSAGES,
        ...MESSAGE_LOGGER_INTEROP_SPIES,
    }),
];

export const MESSAGE_LOGGER_PENDING_CONTENT_PROVIDERS: Provider[] = [
    interopFixtureProvider({
        messages: [],
        deliver: false,
        ...MESSAGE_LOGGER_INTEROP_SPIES,
    }),
];

export const MESSAGE_LOGGER_FAILING_CONTENT_PROVIDERS: Provider[] = [
    interopFixtureProvider({
        messages: [],
        deliver: false,
        ...MESSAGE_LOGGER_INTEROP_SPIES,
    }),
];
