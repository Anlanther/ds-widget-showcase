import { expect, type Page } from "@playwright/test";
import { APP_URLS } from "../models/url.model";
import { CompositionEditor } from "./components/composition-editor";

export class CompositionsPage {
    readonly editor: CompositionEditor;

    constructor(readonly page: Page) {
        this.editor = new CompositionEditor(page);
    }

    async open(): Promise<void> {
        await this.page.goto(APP_URLS.compositions);
        await expect(this.page.getByTestId("composer-heading")).toBeVisible();
    }

    async edit(workflowId: string): Promise<CompositionEditor> {
        await this.page
            .getByTestId(`composer-edit-${workflowId}`)
            .click();
        await this.editor.open();
        return this.editor;
    }

    async export(workflowId: string): Promise<{ readonly text: string }> {
        await this.page
            .getByTestId(`composer-export-${workflowId}`)
            .click();
        const dialog = this.page.getByRole("dialog", {
            name: "Export composition",
        });
        await expect(dialog).toBeVisible();
        await expect(dialog.getByTestId("compexp-textarea")).toHaveValue(
            /composition-export/,
        );
        const text = await dialog
            .getByTestId("compexp-textarea")
            .inputValue();
        await dialog.getByTestId("compexp-close").click();
        return { text };
    }

    async importComposition(document: unknown): Promise<void> {
        await this.page.getByTestId("composer-import").click();
        const dialog = this.page.getByRole("dialog", {
            name: "Import composition",
        });
        await expect(dialog).toBeVisible();
        await dialog
            .getByTestId("compimp-textarea")
            .fill(JSON.stringify(document));
        await dialog.getByTestId("compimp-submit").click();
    }
}
