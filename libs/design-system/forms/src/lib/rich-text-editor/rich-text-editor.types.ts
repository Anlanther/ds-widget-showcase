export type DsRichTextEditorFormat = "html" | "markdown";

export type DsRichTextCommand =
    | "undo"
    | "redo"
    | "bold"
    | "italic"
    | "underline"
    | "strikethrough"
    | "bulletList"
    | "orderedList"
    | "link"
    | "removeFormat";

export interface DsRichTextEditorChange {
    readonly value: string;
    readonly html: string;
    readonly markdown: string;
    readonly text: string;
    readonly wordCount: number;
    readonly characterCount: number;
}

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
