import type {
    DsRichTextEditorChange,
    DsRichTextEditorFormat,
} from "../rich-text-editor.types";
import { htmlToMarkdown, markdownToHtml } from "./markdown.utils";
import { sanitizeRichTextHtml } from "./sanitize.utils";

export function normalizeRichTextValue(
    value: unknown,
    format: DsRichTextEditorFormat,
): string {
    if (typeof value !== "string") {
        return "";
    }
    return format === "markdown" ? value : sanitizeRichTextHtml(value);
}

export function richTextSnapshot(
    html: string,
    format: DsRichTextEditorFormat,
): DsRichTextEditorChange {
    const sanitized = sanitizeRichTextHtml(html);
    const markdown = htmlToMarkdown(sanitized);
    const doc =
        typeof document === "undefined"
            ? null
            : document.implementation.createHTMLDocument("ds-rich-text-text");
    const container = doc?.createElement("div");
    if (container) {
        container.innerHTML = sanitized;
    }
    const text = (container?.textContent ?? "").replace(/\s+/g, " ").trim();
    const words = text ? text.split(/\s+/).length : 0;
    return {
        value: format === "markdown" ? markdown : sanitized,
        html: sanitized,
        markdown,
        text,
        wordCount: words,
        characterCount: text.length,
    };
}

export function valueToEditorHtml(
    value: string,
    format: DsRichTextEditorFormat,
): string {
    return format === "markdown"
        ? markdownToHtml(value)
        : sanitizeRichTextHtml(value);
}
