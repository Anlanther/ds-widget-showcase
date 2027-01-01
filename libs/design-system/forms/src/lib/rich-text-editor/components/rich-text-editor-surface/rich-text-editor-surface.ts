import {
    Component,
    DestroyRef,
    ElementRef,
    computed,
    effect,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { DsSize } from "@design-system/tokens";
import { RichTextEditorSelection } from "../../rich-text-editor.selection";
import type {
    DsRichTextCommand,
    DsRichTextEditorChange,
    DsRichTextEditorFormat,
} from "../../rich-text-editor.types";
import { DEFAULT_RICH_TEXT_COMMANDS } from "../../constants/rich-text-editor.constants";
import {
    executeRichTextCommand,
    readRichTextToolbarState,
} from "../../utils/commands.utils";
import { richTextSnapshot, valueToEditorHtml } from "../../utils/content.utils";
import {
    richTextKeyboardShortcut,
    richTextPasteContent,
} from "../../utils/input.utils";
import { normalizeRichTextLinkUrl } from "../../utils/link.utils";
import { selectionInEditor } from "../../utils/selection.utils";
import { DsRichTextFooter } from "../rich-text-footer/rich-text-footer";
import { DsRichTextLinkPopover } from "../rich-text-link-popover/rich-text-link-popover";
import { DsRichTextToolbar } from "../rich-text-toolbar/rich-text-toolbar";

@Component({
    selector: "ds-rich-text-editor-surface",
    imports: [DsRichTextToolbar, DsRichTextLinkPopover, DsRichTextFooter],
    templateUrl: "./rich-text-editor-surface.html",
    styleUrl: "./rich-text-editor-surface.scss",
})
export class DsRichTextEditorSurface {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly destroyRef = inject(DestroyRef);
    private readonly editorRef =
        viewChild<ElementRef<HTMLDivElement>>("editorEl");
    private readonly selection = new RichTextEditorSelection(() =>
        this.editorElement(),
    );
    private lastSyncedValue: string | null = null;
    private lastSyncedFormat: DsRichTextEditorFormat | null = null;

    readonly value = model<string>("");
    readonly format = input<DsRichTextEditorFormat>("html");
    readonly commands = input<readonly DsRichTextCommand[]>(
        DEFAULT_RICH_TEXT_COMMANDS,
    );
    readonly placeholder = input<string>("Start writing...");
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly required = input<boolean>(false);
    readonly invalid = input<boolean>(false);
    readonly size = input<DsSize | undefined>(undefined);
    readonly editorId = input.required<string>();
    readonly linkInputId = input.required<string>();
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly ariaLabelledBy = input<string | null>(null);
    readonly showToolbar = input<boolean>(true);
    readonly showSource = input<boolean>(false);
    readonly showCounts = input<boolean>(true);

    readonly changed = output<DsRichTextEditorChange>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly isEditable = computed(
        () => !this.disabled() && !this.readonly(),
    );
    protected readonly activeCommands = signal<ReadonlySet<string>>(new Set());
    protected readonly blockTag = signal("p");
    protected readonly wordCount = signal(0);
    protected readonly charCount = signal(0);
    protected readonly currentHtml = signal("");
    protected readonly linkPopoverOpen = signal(false);
    protected readonly linkValue = signal("");
    protected readonly sourceVisible = signal(false);

    constructor() {
        try {
            document.execCommand("defaultParagraphSeparator", false, "p");
        } catch {
            // Not supported in every browser; harmless for the fallback behavior.
        }

        effect(() => {
            const editor = this.editorElement();
            if (!editor) {
                return;
            }
            const value = this.value();
            const format = this.format();
            if (
                value === this.lastSyncedValue &&
                format === this.lastSyncedFormat
            ) {
                return;
            }
            const html = valueToEditorHtml(value, format);
            if (editor.innerHTML !== html) {
                editor.innerHTML = html;
            }
            this.lastSyncedValue = value;
            this.lastSyncedFormat = format;
            this.refreshSnapshot();
        });

        const doc = this.host.nativeElement.ownerDocument;
        const onSelectionChange = (): void => {
            if (selectionInEditor(this.editorElement())) {
                this.selection.save();
                this.updateToolbarState();
            }
        };
        doc.addEventListener("selectionchange", onSelectionChange);
        this.destroyRef.onDestroy(() => {
            doc.removeEventListener("selectionchange", onSelectionChange);
        });
    }

    protected onInput(): void {
        if (!this.isEditable()) {
            return;
        }
        this.commitFromEditor();
    }

    protected onEditorFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onEditorBlur(event: FocusEvent): void {
        this.blurred.emit(event);
    }

    protected onEditorKeydown(event: KeyboardEvent): void {
        const shortcut = richTextKeyboardShortcut(
            event,
            this.linkPopoverOpen(),
        );
        if (!shortcut) {
            return;
        }
        event.preventDefault();
        if (shortcut === "link" && this.isEditable()) {
            this.openLinkPopover();
        } else if (shortcut === "closeLink") {
            this.closeLinkPopover(true);
        }
    }

    protected onPaste(event: ClipboardEvent): void {
        if (!this.isEditable()) {
            return;
        }
        event.preventDefault();
        const content = richTextPasteContent(event);
        if (!content) {
            return;
        }
        this.selection.restore();
        document.execCommand("insertHTML", false, content);
        this.commitFromEditor();
    }

    protected runCommand(command: DsRichTextCommand): void {
        if (!this.isEditable()) {
            return;
        }
        if (command === "link") {
            this.openLinkPopover();
            return;
        }
        this.selection.restore();
        executeRichTextCommand(command);
        this.commitFromEditor();
    }

    protected onBlockChange(tag: string): void {
        if (!this.isEditable()) {
            return;
        }
        this.selection.restore();
        document.execCommand("formatBlock", false, `<${tag}>`);
        this.blockTag.set(tag);
        this.commitFromEditor();
    }

    protected openLinkPopover(): void {
        if (!this.isEditable()) {
            return;
        }
        this.linkValue.set(this.selection.openLink());
        this.linkPopoverOpen.set(true);
    }

    protected closeLinkPopover(returnFocus: boolean): void {
        this.linkPopoverOpen.set(false);
        this.linkValue.set("");
        if (returnFocus) {
            this.selection.restore();
        }
    }

    protected applyLink(): void {
        const url = normalizeRichTextLinkUrl(this.linkValue());
        if (!url) {
            this.closeLinkPopover(true);
            return;
        }
        this.linkPopoverOpen.set(false);
        this.linkValue.set("");
        this.selection.applyLink(url);
        this.commitFromEditor();
        this.editorElement()?.focus();
    }

    protected toggleSource(): void {
        const next = !this.sourceVisible();
        this.sourceVisible.set(next);
        if (next) {
            this.currentHtml.set(this.editorElement()?.innerHTML ?? "");
        }
    }

    private editorElement(): HTMLElement | null {
        return this.editorRef()?.nativeElement ?? null;
    }

    private refreshSnapshot(): void {
        const editor = this.editorElement();
        if (!editor) {
            return;
        }
        const snapshot = richTextSnapshot(editor.innerHTML, this.format());
        this.setSnapshot(snapshot);
        this.updateToolbarState();
    }

    private commitFromEditor(): void {
        const editor = this.editorElement();
        if (!editor) {
            return;
        }
        const snapshot = richTextSnapshot(editor.innerHTML, this.format());
        this.lastSyncedValue = snapshot.value;
        this.lastSyncedFormat = this.format();
        this.setSnapshot(snapshot);
        this.value.set(snapshot.value);
        this.changed.emit(snapshot);
        this.updateToolbarState();
    }

    private setSnapshot(snapshot: DsRichTextEditorChange): void {
        this.currentHtml.set(snapshot.html);
        this.wordCount.set(snapshot.wordCount);
        this.charCount.set(snapshot.characterCount);
    }

    private updateToolbarState(): void {
        const editor = this.editorElement();
        if (!selectionInEditor(editor)) {
            return;
        }
        const state = readRichTextToolbarState(editor);
        this.activeCommands.set(state.activeCommands);
        this.blockTag.set(state.blockTag);
    }
}
