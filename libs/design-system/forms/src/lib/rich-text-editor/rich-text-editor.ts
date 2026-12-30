import {
    Component,
    DestroyRef,
    ElementRef,
    Injector,
    afterNextRender,
    computed,
    effect,
    forwardRef,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DsSize } from "@design-system/tokens";
import { DsButton, DsIconButton } from "@design-system/ui";
import type {
    DsRichTextCommand,
    DsRichTextEditorChange,
    DsRichTextEditorFormat,
} from "./rich-text-editor.types";
import { DEFAULT_RICH_TEXT_COMMANDS } from "./rich-text-editor.types";
import {
    escapeHtml,
    isSafeRichTextHref,
    normalizeRichTextValue,
    richTextSnapshot,
    sanitizeRichTextHtml,
    valueToEditorHtml,
} from "./rich-text-editor.utils";

let nextRichTextEditorId = 0;

@Component({
    selector: "ds-rich-text-editor",
    imports: [DsButton, DsIconButton],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DsRichTextEditor),
            multi: true,
        },
    ],
    templateUrl: "./rich-text-editor.html",
    styleUrl: "./rich-text-editor.scss",
    host: {
        "[attr.data-ds-density]": "size() ?? null",
    },
})
export class DsRichTextEditor implements ControlValueAccessor {
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly injector = inject(Injector);
    private readonly destroyRef = inject(DestroyRef);
    private readonly fallbackId = `ds-rich-text-editor-${++nextRichTextEditorId}`;
    private readonly editorRef =
        viewChild<ElementRef<HTMLDivElement>>("editorEl");
    private readonly linkInputRef =
        viewChild<ElementRef<HTMLInputElement>>("linkInputEl");
    private readonly formDisabled = signal(false);
    private onChange: (value: string) => void = () => undefined;
    private onTouched: () => void = () => undefined;
    private savedRange: Range | null = null;
    private linkRange: Range | null = null;
    private lastSyncedValue: string | null = null;
    private lastSyncedFormat: DsRichTextEditorFormat | null = null;

    readonly value = model<string>("");
    readonly format = input<DsRichTextEditorFormat>("html");
    readonly commands = input<readonly DsRichTextCommand[]>(
        DEFAULT_RICH_TEXT_COMMANDS,
    );
    readonly label = input<string | undefined>(undefined);
    readonly hint = input<string | undefined>(undefined);
    readonly error = input<string | undefined>(undefined);
    readonly placeholder = input<string>("Start writing...");
    readonly disabled = input<boolean>(false);
    readonly readonly = input<boolean>(false);
    readonly required = input<boolean>(false);
    readonly invalid = input<boolean>(false);
    readonly size = input<DsSize | undefined>(undefined);
    readonly id = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly showToolbar = input<boolean>(true);
    readonly showSource = input<boolean>(false);
    readonly showCounts = input<boolean>(true);

    readonly changed = output<DsRichTextEditorChange>();
    readonly focused = output<FocusEvent>();
    readonly blurred = output<FocusEvent>();

    protected readonly editorId = computed(
        () => this.id() ?? `${this.fallbackId}-editor`,
    );
    protected readonly labelId = `${this.fallbackId}-label`;
    protected readonly hintId = `${this.fallbackId}-hint`;
    protected readonly errorId = `${this.fallbackId}-error`;
    protected readonly linkInputId = `${this.fallbackId}-link`;
    protected readonly isDisabled = computed(
        () => this.disabled() || this.formDisabled(),
    );
    protected readonly isInvalid = computed(
        () => Boolean(this.error()) || this.invalid(),
    );
    protected readonly commandSet = computed(() => new Set(this.commands()));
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
            const editor = this.editorRef()?.nativeElement;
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
            if (this.selectionInEditor()) {
                this.saveSelection();
                this.updateToolbarState();
            }
        };
        doc.addEventListener("selectionchange", onSelectionChange);
        this.destroyRef.onDestroy(() => {
            doc.removeEventListener("selectionchange", onSelectionChange);
        });
    }

    writeValue(value: unknown): void {
        const normalized = normalizeRichTextValue(value, this.format());
        this.lastSyncedValue = null;
        this.lastSyncedFormat = null;
        this.value.set(normalized);
    }

    registerOnChange(fn: (value: string) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.formDisabled.set(isDisabled);
    }

    protected hasCommand(command: DsRichTextCommand): boolean {
        return this.commandSet().has(command);
    }

    protected isPressed(command: DsRichTextCommand): boolean {
        return this.activeCommands().has(command);
    }

    protected onInput(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        this.commitFromEditor();
    }

    protected onEditorFocus(event: FocusEvent): void {
        this.focused.emit(event);
    }

    protected onEditorBlur(event: FocusEvent): void {
        this.onTouched();
        this.blurred.emit(event);
    }

    protected onEditorKeydown(event: KeyboardEvent): void {
        if (
            (event.metaKey || event.ctrlKey) &&
            event.key.toLowerCase() === "k"
        ) {
            event.preventDefault();
            if (!this.isDisabled() && !this.readonly()) {
                this.openLinkPopover();
            }
            return;
        }
        if (event.key === "Escape" && this.linkPopoverOpen()) {
            event.preventDefault();
            this.closeLinkPopover(true);
        }
    }

    protected onPaste(event: ClipboardEvent): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        event.preventDefault();
        const data = event.clipboardData;
        if (!data) {
            return;
        }
        const html = data.getData("text/html");
        const text = data.getData("text/plain");
        let content = "";
        if (html) {
            content = sanitizeRichTextHtml(html);
        } else if (text) {
            content = escapeHtml(text).replace(/\n/g, "<br>");
        }
        if (!content) {
            return;
        }
        this.restoreSelection();
        document.execCommand("insertHTML", false, content);
        this.commitFromEditor();
    }

    protected runCommand(command: DsRichTextCommand): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        if (command === "link") {
            this.openLinkPopover();
            return;
        }
        this.restoreSelection();
        switch (command) {
            case "undo":
                document.execCommand("undo");
                break;
            case "redo":
                document.execCommand("redo");
                break;
            case "bold":
                document.execCommand("bold");
                break;
            case "italic":
                document.execCommand("italic");
                break;
            case "underline":
                document.execCommand("underline");
                break;
            case "strikethrough":
                document.execCommand("strikeThrough");
                break;
            case "bulletList":
                document.execCommand("insertUnorderedList");
                break;
            case "orderedList":
                document.execCommand("insertOrderedList");
                break;
            case "removeFormat":
                document.execCommand("removeFormat");
                document.execCommand("formatBlock", false, "<p>");
                break;
        }
        this.commitFromEditor();
    }

    protected onBlockChange(event: Event): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        const tag = (event.target as HTMLSelectElement).value;
        this.restoreSelection();
        document.execCommand("formatBlock", false, `<${tag}>`);
        this.blockTag.set(tag);
        this.commitFromEditor();
    }

    protected openLinkPopover(): void {
        if (this.isDisabled() || this.readonly()) {
            return;
        }
        if (this.selectionInEditor()) {
            this.saveSelection();
        }
        this.linkRange = this.savedRange ? this.savedRange.cloneRange() : null;
        const link = this.currentLink();
        this.linkValue.set(link?.getAttribute("href") ?? "https://");
        this.linkPopoverOpen.set(true);
        afterNextRender(
            () => {
                const input = this.linkInputRef()?.nativeElement;
                input?.focus();
                input?.select();
            },
            { injector: this.injector },
        );
    }

    protected closeLinkPopover(returnFocus: boolean): void {
        this.linkPopoverOpen.set(false);
        this.linkValue.set("");
        if (returnFocus) {
            this.restoreSelection();
        }
    }

    protected onLinkValueChange(event: Event): void {
        this.linkValue.set((event.target as HTMLInputElement).value);
    }

    protected onLinkInputKeydown(event: KeyboardEvent): void {
        if (event.key === "Enter") {
            event.preventDefault();
            this.applyLink();
        } else if (event.key === "Escape") {
            event.preventDefault();
            this.closeLinkPopover(true);
        }
    }

    protected applyLink(): void {
        let url = this.linkValue().trim();
        if (!url) {
            this.closeLinkPopover(true);
            return;
        }
        if (!isSafeRichTextHref(url)) {
            url = "https://" + url.replace(/^\/+/, "");
        }
        this.linkPopoverOpen.set(false);
        this.linkValue.set("");
        this.savedRange = this.linkRange ? this.linkRange.cloneRange() : null;
        this.restoreSelection();
        const selection = window.getSelection();
        const range =
            selection && selection.rangeCount > 0
                ? selection.getRangeAt(0)
                : null;
        if (!range || range.collapsed) {
            document.execCommand(
                "insertHTML",
                false,
                `<a href="${escapeHtml(url)}">${escapeHtml(url)}</a>`,
            );
        } else {
            document.execCommand("createLink", false, url);
        }
        this.commitFromEditor();
        this.editorRef()?.nativeElement.focus();
    }

    protected toggleSource(): void {
        const next = !this.sourceVisible();
        this.sourceVisible.set(next);
        if (next) {
            this.currentHtml.set(
                this.editorRef()?.nativeElement.innerHTML ?? "",
            );
        }
    }

    private refreshSnapshot(): void {
        const editor = this.editorRef()?.nativeElement;
        if (!editor) {
            return;
        }
        const snapshot = richTextSnapshot(editor.innerHTML, this.format());
        this.currentHtml.set(snapshot.html);
        this.wordCount.set(snapshot.wordCount);
        this.charCount.set(snapshot.characterCount);
        this.updateToolbarState();
    }

    private commitFromEditor(): void {
        const editor = this.editorRef()?.nativeElement;
        if (!editor) {
            return;
        }
        const snapshot = richTextSnapshot(editor.innerHTML, this.format());
        this.lastSyncedValue = snapshot.value;
        this.lastSyncedFormat = this.format();
        this.currentHtml.set(snapshot.html);
        this.wordCount.set(snapshot.wordCount);
        this.charCount.set(snapshot.characterCount);
        this.value.set(snapshot.value);
        this.onChange(snapshot.value);
        this.onTouched();
        this.changed.emit(snapshot);
        this.updateToolbarState();
    }

    private selectionInEditor(): boolean {
        const editor = this.editorRef()?.nativeElement;
        const selection = window.getSelection();
        if (!editor || !selection || selection.rangeCount === 0) {
            return false;
        }
        return editor.contains(selection.getRangeAt(0).commonAncestorContainer);
    }

    private saveSelection(): void {
        const editor = this.editorRef()?.nativeElement;
        const selection = window.getSelection();
        if (!editor || !selection || selection.rangeCount === 0) {
            return;
        }
        const range = selection.getRangeAt(0);
        if (editor.contains(range.commonAncestorContainer)) {
            this.savedRange = range.cloneRange();
        }
    }

    private restoreSelection(): void {
        const editor = this.editorRef()?.nativeElement;
        if (!editor) {
            return;
        }
        editor.focus();
        const selection = window.getSelection();
        if (!selection) {
            return;
        }
        selection.removeAllRanges();
        if (this.savedRange) {
            selection.addRange(this.savedRange);
            return;
        }
        const range = document.createRange();
        range.selectNodeContents(editor);
        range.collapse(false);
        selection.addRange(range);
    }

    private currentLink(): HTMLAnchorElement | null {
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

    private currentBlockTag(): string {
        const editor = this.editorRef()?.nativeElement;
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

    private currentCommandState(command: string): boolean {
        try {
            return document.queryCommandState(command);
        } catch {
            return false;
        }
    }

    private updateToolbarState(): void {
        if (!this.selectionInEditor()) {
            return;
        }
        const states: Record<string, string> = {
            bold: "bold",
            italic: "italic",
            underline: "underline",
            strikethrough: "strikeThrough",
            bulletList: "insertUnorderedList",
            orderedList: "insertOrderedList",
        };
        const active = new Set<string>();
        for (const [command, stateCommand] of Object.entries(states)) {
            if (this.currentCommandState(stateCommand)) {
                active.add(command);
            }
        }
        this.activeCommands.set(active);
        this.blockTag.set(this.currentBlockTag());
    }
}
