export function selectionInEditor(editor: HTMLElement | null): boolean {
    const selection = window.getSelection();
    if (!editor || !selection || selection.rangeCount === 0) {
        return false;
    }
    return editor.contains(selection.getRangeAt(0).commonAncestorContainer);
}

export function saveEditorSelection(editor: HTMLElement | null): Range | null {
    const selection = window.getSelection();
    if (!editor || !selection || selection.rangeCount === 0) {
        return null;
    }
    const range = selection.getRangeAt(0);
    return editor.contains(range.commonAncestorContainer)
        ? range.cloneRange()
        : null;
}

export function restoreEditorSelection(
    editor: HTMLElement | null,
    range: Range | null,
): void {
    if (!editor) {
        return;
    }
    editor.focus();
    const selection = window.getSelection();
    if (!selection) {
        return;
    }
    selection.removeAllRanges();
    if (range) {
        selection.addRange(range);
        return;
    }
    const next = document.createRange();
    next.selectNodeContents(editor);
    next.collapse(false);
    selection.addRange(next);
}
