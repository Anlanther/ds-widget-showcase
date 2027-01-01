import { fireEvent, waitFor, within } from "storybook/test";

export async function playCoreChatSendStarter(
    canvasElement: HTMLElement,
    starter = "Summarize the workspace",
): Promise<void> {
    const canvas = within(canvasElement);
    const element = await waitFor(
        () => {
            const found = canvas.queryByText(starter);
            if (!found) {
                throw new Error(`Starter "${starter}" is not rendered yet.`);
            }
            return found;
        },
        { timeout: 5000 },
    );
    await fireEvent.click(element);
}
