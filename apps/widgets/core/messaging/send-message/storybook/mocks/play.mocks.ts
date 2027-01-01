import { clickTestId, fillInputTestId } from "@workspace/storybook";
import { SEND_MESSAGE_FIXTURE_DRAFT } from "./fixtures.mocks";

export async function playSendMessageCompose(
    canvasElement: HTMLElement,
    text = SEND_MESSAGE_FIXTURE_DRAFT,
): Promise<void> {
    await fillInputTestId(canvasElement, "sendmsg-text", text);
    await clickTestId(canvasElement, "sendmsg-send", {
        requireEnabled: true,
    });
}
