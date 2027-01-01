import {
    ALLOWED_HTML_TAGS,
    DROPPED_HTML_TAGS,
} from "../constants/rich-text-editor-html.constants";

export function escapeHtml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export function isSafeRichTextHref(href: string): boolean {
    return /^(https?:|mailto:|tel:|\/|#)/i.test(href.trim());
}

export function sanitizeRichTextHtml(html: string): string {
    if (typeof document === "undefined") {
        return html;
    }
    const source = document.implementation.createHTMLDocument(
        "ds-rich-text-source",
    );
    const container = source.createElement("div");
    container.innerHTML = html;
    const output = source.createElement("div");

    const cleanNode = (node: Node): Node[] => {
        if (node.nodeType === Node.TEXT_NODE) {
            return [source.createTextNode(node.textContent ?? "")];
        }
        if (node.nodeType !== Node.ELEMENT_NODE) {
            return [];
        }
        const element = node as HTMLElement;
        const tag = element.tagName;
        if (DROPPED_HTML_TAGS.has(tag)) {
            return [];
        }
        const children = Array.from(element.childNodes).flatMap((child) =>
            cleanNode(child),
        );
        if (!ALLOWED_HTML_TAGS.has(tag)) {
            return children;
        }
        const clean = source.createElement(tag.toLowerCase());
        if (tag === "A") {
            const href = element.getAttribute("href")?.trim() ?? "";
            if (href && isSafeRichTextHref(href)) {
                clean.setAttribute("href", href);
            }
        }
        children.forEach((child) => clean.appendChild(child));
        return [clean];
    };

    Array.from(container.childNodes).forEach((child) => {
        cleanNode(child).forEach((node) => output.appendChild(node));
    });
    return output.innerHTML;
}
