import { clickTestId } from "@workspace/storybook";

export async function playGridDemoBulkSave(
    canvasElement: HTMLElement,
): Promise<void> {
    await clickTestId(canvasElement, "grid-demo-edit");
    await clickTestId(canvasElement, "grid-demo-apply-bulk");
    await clickTestId(canvasElement, "grid-demo-send", {
        requireEnabled: true,
    });
}
