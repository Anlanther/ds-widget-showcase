import { clickTestId } from "@workspace/storybook";

export async function playShowcaseConsoleOpenApp(
    canvasElement: HTMLElement,
): Promise<void> {
    await clickTestId(canvasElement, "sconsole-open-app");
}
