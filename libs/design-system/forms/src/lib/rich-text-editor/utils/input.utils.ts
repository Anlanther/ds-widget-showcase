import { escapeHtml, sanitizeRichTextHtml } from "./sanitize.utils";

export type RichTextEditorShortcut = "link" | "closeLink";

export function richTextKeyboardShortcut(
    event: KeyboardEvent,
    linkPopoverOpen: boolean,
): RichTextEditorShortcut | null {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        return "link";
    }
    if (event.key === "Escape" && linkPopoverOpen) {
        return "closeLink";
    }
    return null;
}

export function richTextPasteContent(event: ClipboardEvent): string {
    const data = event.clipboardData;
    if (!data) {
        return "";
    }
    const html = data.getData("text/html");
    const text = data.getData("text/plain");
    if (html) {
        return sanitizeRichTextHtml(html);
    }
    return text ? escapeHtml(text).replace(/\n/g, "<br>") : "";
}
