import { escapeHtml, isSafeRichTextHref } from "./sanitize.utils";

export function findCurrentRichTextLink(): HTMLAnchorElement | null {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
        return null;
    }
    let node: Node | null = selection.anchorNode;
    if (!node) {
        return null;
    }
    if (node.nodeType === Node.TEXT_NODE) {
        node = node.parentElement;
    }
    return node instanceof Element ? node.closest("a") : null;
}

export function normalizeRichTextLinkUrl(value: string): string | null {
    const url = value.trim();
    if (!url) {
        return null;
    }
    return isSafeRichTextHref(url) ? url : "https://" + url.replace(/^\/+/, "");
}

export function applyRichTextLink(url: string): void {
    const selection = window.getSelection();
    const range =
        selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
    if (!range || range.collapsed) {
        document.execCommand(
            "insertHTML",
            false,
            `<a href="${escapeHtml(url)}">${escapeHtml(url)}</a>`,
        );
        return;
    }
    document.execCommand("createLink", false, url);
}
