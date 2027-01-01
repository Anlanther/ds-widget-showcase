import { fireEvent, waitFor, within } from "storybook/test";
import { SEND_MESSAGE_FIXTURE_DRAFT } from "./fixtures.mocks";

export async function playSendMessageCompose(
    canvasElement: HTMLElement,
    text = SEND_MESSAGE_FIXTURE_DRAFT,
): Promise<void> {
    const canvas = within(canvasElement);
    const fieldHost = await waitFor(
        () => canvas.getByTestId("sendmsg-text"),
        { timeout: 5000 },
    );
    const input = fieldHost.querySelector("input");
    if (!input) {
        throw new Error("Message input is not rendered.");
    }
    await fireEvent.input(input, { target: { value: text } });
    const sendHost = await waitFor(() => canvas.getByTestId("sendmsg-send"), {
        timeout: 5000,
    });
    const button = await waitFor(
        () => {
            const element = sendHost.querySelector("button") ?? sendHost;
            if ((element as HTMLButtonElement).disabled) {
                throw new Error("Send button is still disabled.");
            }
            return element;
        },
        { timeout: 5000 },
    );
    await fireEvent.click(button);
}
