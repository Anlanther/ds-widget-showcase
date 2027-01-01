import type { DsRichTextCommand } from "../rich-text-editor.types";

export const DEFAULT_RICH_TEXT_COMMANDS: readonly DsRichTextCommand[] = [
    "undo",
    "redo",
    "bold",
    "italic",
    "underline",
    "strikethrough",
    "bulletList",
    "orderedList",
    "link",
    "removeFormat",
];

export const RICH_TEXT_COMMAND_ACTIONS: Partial<
    Record<DsRichTextCommand, string>
> = {
    undo: "undo",
    redo: "redo",
    bold: "bold",
    italic: "italic",
    underline: "underline",
    strikethrough: "strikeThrough",
    bulletList: "insertUnorderedList",
    orderedList: "insertOrderedList",
};

export const TOOLBAR_STATE_COMMANDS: Readonly<Record<string, string>> = {
    bold: "bold",
    italic: "italic",
    underline: "underline",
    strikethrough: "strikeThrough",
    bulletList: "insertUnorderedList",
    orderedList: "insertOrderedList",
};
