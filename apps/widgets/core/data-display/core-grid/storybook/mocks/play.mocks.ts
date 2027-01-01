import { clickTestId } from "@workspace/storybook";

export async function playCoreGridBulkSave(
    canvasElement: HTMLElement,
): Promise<void> {
    await clickTestId(canvasElement, "core-grid-edit");
    await clickTestId(canvasElement, "core-grid-apply-bulk");
    await clickTestId(canvasElement, "core-grid-send", {
        requireEnabled: true,
    });
}
