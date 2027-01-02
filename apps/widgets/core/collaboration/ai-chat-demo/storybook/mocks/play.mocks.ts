import { clickText } from "@workspace/storybook";

export async function playAiChatDemoSendStarter(
    canvasElement: HTMLElement,
    starter = "Summarize the workspace",
): Promise<void> {
    await clickText(canvasElement, starter);
}
