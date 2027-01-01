import { fireEvent, waitFor, within } from "storybook/test";

export async function playShowcaseConsoleOpenApp(
    canvasElement: HTMLElement,
): Promise<void> {
    const canvas = within(canvasElement);
    const host = await waitFor(() => canvas.getByTestId("sconsole-open-app"), {
        timeout: 5000,
    });
    const button = host.querySelector("button") ?? host;
    await fireEvent.click(button);
}
