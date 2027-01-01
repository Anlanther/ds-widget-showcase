import { fireEvent, waitFor, within } from "storybook/test";

function waitForTestId(
    container: HTMLElement,
    testId: string,
): Promise<HTMLElement> {
    const canvas = within(container);
    return waitFor(() => canvas.getByTestId(testId), { timeout: 5000 });
}

export async function playCoreGridBulkSave(
    canvasElement: HTMLElement,
): Promise<void> {
    const editButton = await waitForTestId(canvasElement, "core-grid-edit");
    await fireEvent.click(editButton.querySelector("button") ?? editButton);
    const applyButton = await waitForTestId(
        canvasElement,
        "core-grid-apply-bulk",
    );
    await fireEvent.click(applyButton.querySelector("button") ?? applyButton);
    const sendButton = await waitFor(
        () => {
            const host = within(canvasElement).getByTestId("core-grid-send");
            const button = host.querySelector("button") ?? host;
            if ((button as HTMLButtonElement).disabled) {
                throw new Error("Send button is not enabled yet.");
            }
            return button;
        },
        { timeout: 5000 },
    );
    await fireEvent.click(sendButton);
}
