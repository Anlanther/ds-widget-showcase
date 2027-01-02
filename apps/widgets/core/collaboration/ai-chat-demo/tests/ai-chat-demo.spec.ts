import { expect, test } from "@playwright/test";
import {
    assistantActions,
    collectDiagnostics,
    openAiChatDemoPreview,
    sendPrompt,
    thinkingPanel,
    thinkingTrigger,
} from "./ai-chat-demo.helpers";

const REASONING_TEXT = "I will inspect the workspace data first";

test.describe("ai chat demo thinking", () => {
    test.describe.configure({ timeout: 120000 });

    test("expands thinking while streaming and collapses after completion", async ({
        page,
    }) => {
        const diagnostics = collectDiagnostics(page);
        await openAiChatDemoPreview(page);
        await sendPrompt(page, "Run a tool lookup");

        const panel = thinkingPanel(page);
        const trigger = thinkingTrigger(page);
        await expect(panel).toBeVisible();
        await expect(trigger).toHaveAttribute("aria-expanded", "true");

        await expect(assistantActions(page)).toBeVisible();
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await expect(panel.getByText(REASONING_TEXT)).toBeHidden();

        await expect.poll(() => diagnostics).toEqual([]);
    });

    test("lets the user reopen completed thinking", async ({ page }) => {
        const diagnostics = collectDiagnostics(page);
        await openAiChatDemoPreview(page);
        await sendPrompt(page, "Run a tool lookup");

        await expect(assistantActions(page)).toBeVisible();
        const panel = thinkingPanel(page);
        const trigger = thinkingTrigger(page);
        await expect(trigger).toHaveAttribute("aria-expanded", "false");

        await trigger.click();
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
        await expect(panel.getByText(REASONING_TEXT)).toBeVisible();

        await trigger.click();
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await expect(panel.getByText(REASONING_TEXT)).toBeHidden();

        await expect.poll(() => diagnostics).toEqual([]);
    });
});
