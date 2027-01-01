import type { Provider } from "@angular/core";
import { interopFixtureProvider } from "@interop/storybook";
import { sendMessageInteropPublish } from "./spies.mocks";

export const SEND_MESSAGE_FIXTURE_PROVIDERS: Provider[] = [
    interopFixtureProvider({
        onPublish: (sender: unknown, message: unknown) =>
            sendMessageInteropPublish(sender, message),
    }),
];

export const SEND_MESSAGE_PENDING_CONTENT_PROVIDERS: Provider[] = [
    interopFixtureProvider({
        pending: true,
        onPublish: (sender: unknown, message: unknown) =>
            sendMessageInteropPublish(sender, message),
    }),
];

export const SEND_MESSAGE_FAILING_CONTENT_PROVIDERS: Provider[] = [
    interopFixtureProvider({
        pending: true,
        onPublish: (sender: unknown, message: unknown) =>
            sendMessageInteropPublish(sender, message),
    }),
];
