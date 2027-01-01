import {
    RICH_TEXT_COMMAND_ACTIONS,
    TOOLBAR_STATE_COMMANDS,
} from "../constants/rich-text-editor.constants";
import type { DsRichTextCommand } from "../rich-text-editor.types";

export function executeRichTextCommand(command: DsRichTextCommand): void {
    if (command === "removeFormat") {
        document.execCommand("removeFormat");
        document.execCommand("formatBlock", false, "<p>");
        return;
    }
    const action = RICH_TEXT_COMMAND_ACTIONS[command];
    if (action) {
        document.execCommand(action);
    }
}

function currentBlockTag(editor: HTMLElement | null): string {
    const selection = window.getSelection();
    if (!editor || !selection || selection.rangeCount === 0) {
        return "p";
    }
    let node: Node | null = selection.anchorNode;
    if (!node || !editor.contains(node)) {
        return "p";
    }
    if (node.nodeType === Node.TEXT_NODE) {
        node = node.parentElement;
    }
    if (!(node instanceof Element)) {
        return "p";
    }
    const block = node.closest("h2, h3, blockquote, pre, p, li");
    if (!block || !editor.contains(block)) {
        return "p";
    }
    const tag = block.tagName.toLowerCase();
    return ["h2", "h3", "blockquote", "pre"].includes(tag) ? tag : "p";
}

function queryCommandState(command: string): boolean {
    try {
        return document.queryCommandState(command);
    } catch {
        return false;
    }
}

export interface RichTextToolbarState {
    readonly activeCommands: ReadonlySet<string>;
    readonly blockTag: string;
}

export function readRichTextToolbarState(
    editor: HTMLElement | null,
): RichTextToolbarState {
    const activeCommands = new Set<string>();
    for (const [command, stateCommand] of Object.entries(
        TOOLBAR_STATE_COMMANDS,
    )) {
        if (queryCommandState(stateCommand)) {
            activeCommands.add(command);
        }
    }
    return { activeCommands, blockTag: currentBlockTag(editor) };
}
