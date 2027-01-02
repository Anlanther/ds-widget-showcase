import type { Locator, Page } from "@playwright/test";
import {
    collectPageDiagnostics,
    openWidgetPreview,
} from "@testing-utils/testing-utils";

export function collectDiagnostics(page: Page): string[] {
    return collectPageDiagnostics(page);
}

export async function openAiChatDemoPreview(page: Page): Promise<void> {
    await openWidgetPreview(page, {
        container: "widgets_ai_chat_demo",
        rootTestId: "aichat-root",
        ready: page.getByTestId("aichat-composer"),
    });
}

export function composerInput(page: Page): Locator {
    return page.getByTestId("aichat-composer-input").locator("textarea");
}

export async function sendPrompt(page: Page, prompt: string): Promise<void> {
    const input = composerInput(page);
    await input.fill(prompt);
    await input.press("Enter");
}

export function thinkingPanel(page: Page): Locator {
    return page
        .getByTestId("aichat-messages")
        .locator('[data-test^="wkchat-thinking-"]')
        .first();
}

export function thinkingTrigger(page: Page): Locator {
    return thinkingPanel(page).getByRole("button", { name: "Thinking" });
}

export function assistantActions(page: Page): Locator {
    return page
        .getByTestId("aichat-messages")
        .locator('[data-test^="wkchat-actions-"]')
        .first();
}
